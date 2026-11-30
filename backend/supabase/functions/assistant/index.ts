import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

import {
  orchestrate,
  ProviderLimitError,
  ProviderUnavailableError,
} from "../_shared/orchestrator.ts";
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
} from "../_shared/runtime.ts";
import type { AiAssistantCode, AiToolName } from "../_shared/tools.ts";

type ConversationStatus =
  | "AI_ACTIVE"
  | "HANDOFF_REQUESTED"
  | "QUEUED"
  | "ASSIGNED"
  | "HUMAN_ACTIVE"
  | "RESOLVED"
  | "AI_RESUMED"
  | "CLOSED";

const MODEL = Deno.env.get("AI_MODEL") ?? "gemini-3.5-flash-lite";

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

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "authentication_required" }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "backend_not_configured" }, 500);

  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
  });
  const serviceClient = createClient(url, service);
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: "authentication_required" }, 401);
  const email = userData.user.email ?? "";
  if (!modelAccessAllowed(email, Deno.env.get("AI_ALLOWED_EMAILS") ?? "")) {
    return json({ error: "ai_limited_to_controlled_accounts" }, 403);
  }

  let parsed: ReturnType<typeof validateAssistantRequest>;
  try {
    parsed = validateAssistantRequest(await request.json());
  } catch {
    return json({ error: "invalid_body" }, 400);
  }
  if ("error" in parsed) return json({ error: parsed.error }, 400);
  const { assistant, message, conversationId } = parsed;

  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await userClient
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("author_id", userData.user.id)
    .gte("created_at", since);
  if (rateLimitExceeded(count)) return json({ error: "rate_limited" }, 429);

  const { data: conversation, error: conversationError } = await userClient
    .from("conversations")
    .select("status")
    .eq("id", conversationId)
    .maybeSingle();
  if (conversationError || !conversation) return json({ error: "conversation_forbidden" }, 403);

  const contents: GeminiContent[] = [];
  let primed = false;
  const history = await userClient
    .from("messages")
    .select("author_kind, body")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(6);
  const prior = recentContext(history.data ?? [], message);
  const result = await orchestrate({
    assistant: assistant as AiAssistantCode,
    status: conversation.status as ConversationStatus,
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
      return callGemini(contents, tools);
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
      return json({ error: "handoff_failed", detail: safeDetail(error.message) }, 409);
    }
  }

  await Promise.all(
    result.tools.map((tool) =>
      serviceClient.rpc("record_tool_execution", {
        p_conversation_id: conversationId,
        p_actor: userData.user.id,
        p_tool_name: tool.name,
        p_status: tool.status,
        p_error_code: tool.status === "succeeded" ? null : "tool_rejected",
      }),
    ),
  );

  const reply = assembleAssistantReply({ assistant, result, model: MODEL });
  if (reply.save) {
    const { error } = await serviceClient.rpc("append_assistant_message", {
      p_conversation_id: conversationId,
      p_actor: userData.user.id,
      p_body: reply.visibleText,
      p_visibility: reply.visibility,
      p_generated: result.providerCalls > 0,
    });
    if (error) return json({ error: "reply_not_saved", detail: safeDetail(error.message) }, 409);
  }

  return json(reply.body);
});

type GeminiPart = {
  text?: string;
  thought?: boolean;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: unknown };
};
type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

async function callGemini(contents: GeminiContent[], tools: readonly AiToolName[]) {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key || Deno.env.get("AI_ENABLED") === "false") throw new ProviderUnavailableError();
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    Number(Deno.env.get("AI_REQUEST_TIMEOUT_MS") ?? 20_000),
  );
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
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
          generationConfig: {
            maxOutputTokens: Number(Deno.env.get("AI_MAX_OUTPUT_TOKENS") ?? 800),
          },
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
    contents.push({
      role: "model",
      parts: parts.filter((part) => part.thought !== true),
    });
    return interpreted;
  } catch (error) {
    if (error instanceof ProviderLimitError || error instanceof ProviderUnavailableError)
      throw error;
    throw new ProviderUnavailableError();
  } finally {
    clearTimeout(timeout);
  }
}

async function executeTool(
  client: SupabaseClient,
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

async function rpc(client: SupabaseClient, name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return scrubForModel(data);
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
