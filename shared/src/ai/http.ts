import type { ConversationStatus } from "../conversations/lifecycle.ts";
import { orchestrate, ProviderLimitError, ProviderUnavailableError } from "./orchestrator.ts";
import {
  assembleAssistantReply,
  interpretModelParts,
  modelAccessAllowed,
  modelPrompt,
  planToolCall,
  quotaFailure,
  rateLimitExceeded,
  recentContext,
  safeDetail,
  scrubForModel,
  validateAssistantRequest,
} from "./runtime.ts";
import type { AiAssistantCode, AiToolName } from "./tools.ts";

export const ASSISTANT_PUBLIC_ORIGINS = [
  "https://nutriland-ai.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
] as const;

const ASSISTANT_CORS_HEADERS =
  "authorization, apikey, content-type, x-client-info, x-supabase-api-version";

export function assistantCorsHeaders(
  origin: string | null,
  extraOrigins: string | undefined,
): Record<string, string> | null {
  if (!origin) return {};
  const allowed = new Set<string>([
    ...ASSISTANT_PUBLIC_ORIGINS,
    ...(extraOrigins ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item !== "*"),
  ]);
  if (!allowed.has(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": ASSISTANT_CORS_HEADERS,
    "access-control-max-age": "600",
    vary: "Origin",
  };
}

export function resolveAssistantTransport(input: {
  method: string;
  origin: string | null;
  extraOrigins?: string;
  outcomeStatus?: number;
  outcomeBody?: unknown;
}): { status: number; headers: Record<string, string>; body: string | null } {
  const cors = assistantCorsHeaders(input.origin, input.extraOrigins);
  if (cors === null) {
    return {
      status: 403,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: "origin_not_allowed" }),
    };
  }
  if (input.method === "OPTIONS") return { status: 204, headers: cors, body: null };
  return {
    status: input.outcomeStatus ?? 200,
    headers: { ...cors, "content-type": "application/json" },
    body: JSON.stringify(input.outcomeBody ?? {}),
  };
}

type GeminiPart = {
  text?: string;
  thought?: boolean;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: unknown };
};
type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

type FetchResponse = { status: number; ok: boolean; json: () => Promise<unknown> };
type FetchLike = (url: string, init: Record<string, unknown>) => Promise<FetchResponse>;

function platformFetch(): FetchLike {
  const candidate = (globalThis as { fetch?: FetchLike }).fetch;
  if (!candidate) throw new ProviderUnavailableError();
  return candidate;
}

function armTimeout(milliseconds: number): { signal: unknown; stop: () => void } {
  const timers = globalThis as {
    AbortController?: new () => { signal: unknown; abort: () => void };
    setTimeout?: (callback: () => void, delay: number) => number;
    clearTimeout?: (handle: number) => void;
  };
  const controller = timers.AbortController ? new timers.AbortController() : null;
  const handle = timers.setTimeout?.(() => controller?.abort(), milliseconds);
  return {
    signal: controller?.signal,
    stop: () => {
      if (handle !== undefined) timers.clearTimeout?.(handle);
    },
  };
}

type QueryError = { message: string };
type QueryResult = { data?: unknown; error?: QueryError | null; count?: number | null };

export type AssistantQuery = {
  select: (...args: unknown[]) => AssistantQuery;
  eq: (...args: unknown[]) => AssistantQuery;
  gte: (...args: unknown[]) => AssistantQuery;
  order: (...args: unknown[]) => AssistantQuery;
  limit: (...args: unknown[]) => AssistantQuery;
  maybeSingle: () => Promise<QueryResult>;
  then: PromiseLike<QueryResult>["then"];
};

export type AssistantDatabase = {
  auth: {
    getUser: () => Promise<{
      data: { user: { id: string; email?: string | null } | null };
      error: QueryError | null;
    }>;
  };
  from: (table: string) => AssistantQuery;
  rpc: (name: string, args?: Record<string, unknown>) => Promise<QueryResult>;
};

const DECLARATIONS: Record<
  string,
  { description: string; properties: Record<string, unknown>; required?: string[] }
> = {
  search_products: {
    description: "Busca productos publicados por texto, categoría, marca o precio en soles.",
    properties: {
      query: { type: "string" },
      categorySlug: { type: "string" },
      brandSlug: { type: "string" },
      maxPrice: { type: "number" },
    },
  },
  get_product_details: {
    description: "Devuelve el detalle publicado de un producto por su slug.",
    properties: { slug: { type: "string" } },
    required: ["slug"],
  },
  check_stock: {
    description: "Consulta la existencia contada de una variante. unknown no es disponibilidad.",
    properties: { variantId: { type: "string" } },
    required: ["variantId"],
  },
  get_current_price: {
    description: "Consulta el precio publicado de una variante.",
    properties: { variantId: { type: "string" } },
    required: ["variantId"],
  },
  compare_products: {
    description: "Compara dos productos publicados por slug.",
    properties: { leftSlug: { type: "string" }, rightSlug: { type: "string" } },
    required: ["leftSlug", "rightSlug"],
  },
  get_promotions: {
    description: "Lista promociones operativas registradas.",
    properties: {},
  },
  calculate_cart_total: {
    description: "Calcula el total del carrito del usuario autenticado.",
    properties: {},
  },
  add_to_cart: {
    description:
      "Prepara una adición al carrito. No la ejecuta: el cliente debe confirmar el identificador devuelto.",
    properties: { variantId: { type: "string" }, quantity: { type: "number" } },
    required: ["variantId"],
  },
  get_order_status: {
    description: "Consulta el estado de un pedido propio.",
    properties: { orderId: { type: "string" } },
    required: ["orderId"],
  },
  search_knowledge_base: {
    description: "Recupera fragmentos publicados de conocimiento institucional por texto.",
    properties: { query: { type: "string" } },
    required: ["query"],
  },
  request_human_handoff: {
    description: "Registra una transferencia a una persona.",
    properties: { category: { type: "string" }, reason: { type: "string" } },
    required: ["category", "reason"],
  },
  request_stock_confirmation: {
    description: "Registra una solicitud humana para confirmar existencia no contada.",
    properties: {
      variantId: { type: "string" },
      quantity: { type: "number" },
      note: { type: "string" },
    },
    required: ["variantId"],
  },
  commercial_snapshot: {
    description: "Devuelve conteos comerciales agregados, sin datos personales.",
    properties: {},
  },
  summarize_conversation: {
    description: "Devuelve los mensajes recientes autorizados para resumirlos.",
    properties: {},
  },
  generate_social_content: {
    description:
      "Devuelve datos publicados de un producto para redactar un borrador. No publica en redes.",
    properties: { slug: { type: "string" }, channel: { type: "string" } },
    required: ["slug"],
  },
};

export async function handleAssistantRequest(input: {
  method: string;
  authorization: string | null;
  bodyText: string | null;
  model: string;
  env: (name: string) => string | undefined;
  clients: { user: AssistantDatabase; service: AssistantDatabase } | null;
  fetchImpl?: FetchLike;
}): Promise<{ status: number; body: unknown }> {
  if (input.method !== "POST") return { status: 405, body: { error: "method_not_allowed" } };
  if (!input.authorization?.startsWith("Bearer ")) {
    return { status: 401, body: { error: "authentication_required" } };
  }
  if (!input.clients) return { status: 500, body: { error: "backend_not_configured" } };

  const { user: userClient, service: serviceClient } = input.clients;
  const { data: userData, error: userError } = await userClient.auth.getUser();
  const account = userData.user;
  if (userError || !account) return { status: 401, body: { error: "authentication_required" } };
  const email = account.email ?? "";
  if (
    !modelAccessAllowed(
      email,
      input.env("AI_ALLOWED_EMAILS") ?? "",
      input.env("AI_ACCESS_MODE") ?? "allowlist",
      input.env("AI_ADDITIONAL_ALLOWED_EMAILS") ?? "",
    )
  ) {
    return { status: 403, body: { error: "ai_limited_to_controlled_accounts" } };
  }

  let parsed: ReturnType<typeof validateAssistantRequest>;
  try {
    parsed = validateAssistantRequest(JSON.parse(input.bodyText ?? ""));
  } catch {
    return { status: 400, body: { error: "invalid_body" } };
  }
  if ("error" in parsed) return { status: 400, body: { error: parsed.error } };
  const { assistant, message, conversationId } = parsed;

  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await userClient
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("author_id", account.id)
    .gte("created_at", since);
  if (rateLimitExceeded(count ?? null)) return { status: 429, body: { error: "rate_limited" } };

  const { data: conversation, error: conversationError } = await userClient
    .from("conversations")
    .select("status")
    .eq("id", conversationId)
    .maybeSingle();
  if (conversationError || !conversation) {
    return { status: 403, body: { error: "conversation_forbidden" } };
  }

  const contents: GeminiContent[] = [];
  let primed = false;
  const history = await userClient
    .from("messages")
    .select("author_kind, body")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(6);
  const prior = recentContext(
    (history.data as Array<{ author_kind: string; body: unknown }> | null) ?? [],
    message,
  );
  const result = await orchestrate({
    assistant: assistant as AiAssistantCode,
    status: (conversation as { status: ConversationStatus }).status,
    message,
    context: prior,
    ask: async ({ tools, message: current, pendingResults }) => {
      const quota = await serviceClient.rpc("reserve_ai_call");
      if (quota.error) {
        if (quotaFailure(String(quota.error.message)) === "limit") throw new ProviderLimitError();
        throw new ProviderUnavailableError();
      }
      if (!primed) {
        contents.push({ role: "user", parts: [{ text: modelPrompt(prior, current) }] });
        primed = true;
      }
      if (pendingResults.length > 0) {
        contents.push({
          role: "user",
          parts: pendingResults.map((pending) => ({
            functionResponse: {
              name: pending.name,
              response: { result: scrubForModel(pending.output) },
            },
          })),
        });
      }
      return callGemini(
        contents,
        tools,
        input.model,
        input.env,
        input.fetchImpl ?? platformFetch(),
      );
    },
    execute: (name, args) => executeTool(userClient, conversationId, name, args),
  });

  if (result.handoff && assistant !== "seller_copilot") {
    const { error } = await userClient.rpc("request_handoff", {
      p_conversation_id: conversationId,
      p_category: result.handoff.category,
      p_reason: result.handoff.reason,
    });
    if (error && !String(error.message).includes("duplicate_handoff")) {
      return { status: 409, body: { error: "handoff_failed", detail: safeDetail(error.message) } };
    }
  }

  await Promise.all(
    result.tools.map((tool) =>
      serviceClient.rpc("record_tool_execution", {
        p_conversation_id: conversationId,
        p_actor: account.id,
        p_tool_name: tool.name,
        p_status: tool.status,
        p_error_code: tool.status === "succeeded" ? null : "tool_rejected",
      }),
    ),
  );

  const reply = assembleAssistantReply({ assistant, result, model: input.model });
  if (reply.save) {
    const { error } = await serviceClient.rpc("append_assistant_message", {
      p_conversation_id: conversationId,
      p_actor: account.id,
      p_body: reply.visibleText,
      p_visibility: reply.visibility,
      p_generated: result.providerCalls > 0,
    });
    if (error) {
      return { status: 409, body: { error: "reply_not_saved", detail: safeDetail(error.message) } };
    }
  }

  return { status: 200, body: reply.body };
}

async function callGemini(
  contents: GeminiContent[],
  tools: readonly AiToolName[],
  model: string,
  env: (name: string) => string | undefined,
  fetchImpl: FetchLike,
) {
  const key = env("GEMINI_API_KEY");
  if (!key || env("AI_ENABLED") === "false") throw new ProviderUnavailableError();
  const timeout = armTimeout(Number(env("AI_REQUEST_TIMEOUT_MS") ?? 20_000));
  try {
    const response = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: timeout.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents,
          tools: [
            {
              functionDeclarations: tools.map((name) => ({
                name,
                description: DECLARATIONS[name]?.description ?? name,
                parameters: {
                  type: "object",
                  properties: DECLARATIONS[name]?.properties ?? {},
                  required: DECLARATIONS[name]?.required ?? [],
                },
              })),
            },
          ],
          toolConfig: { functionCallingConfig: { mode: "AUTO" } },
          generationConfig: { maxOutputTokens: Number(env("AI_MAX_OUTPUT_TOKENS") ?? 800) },
        }),
      },
    );
    if (response.status === 429) throw new ProviderLimitError();
    if (!response.ok) throw new ProviderUnavailableError();
    const payload = (await response.json()) as {
      candidates?: Array<{ content?: GeminiContent }>;
    };
    const parts = payload.candidates?.[0]?.content?.parts ?? [];
    const interpreted = interpretModelParts(parts);
    contents.push({ role: "model", parts: parts.filter((part) => part.thought !== true) });
    return interpreted;
  } catch (error) {
    if (error instanceof ProviderLimitError || error instanceof ProviderUnavailableError)
      throw error;
    throw new ProviderUnavailableError();
  } finally {
    timeout.stop();
  }
}

async function executeTool(
  client: AssistantDatabase,
  conversationId: string,
  name: AiToolName,
  args: Record<string, unknown>,
): Promise<unknown> {
  const plan = planToolCall(name, args, conversationId);
  if (plan.kind === "history") {
    const { data, error } = await client
      .from("messages")
      .select("author_kind, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(12);
    if (error) throw error;
    return scrubForModel(data);
  }
  return rpc(client, plan.name, plan.args);
}

async function rpc(client: AssistantDatabase, name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return scrubForModel(data);
}
