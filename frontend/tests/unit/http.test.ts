import { describe, expect, it } from "vitest";

import {
  assistantCorsHeaders,
  handleAssistantRequest,
  resolveAssistantTransport,
  type AssistantDatabase,
  type AssistantQuery,
} from "@nutriland/shared";

type RpcResult = { data?: unknown; error?: { message: string } | null };
type RpcHandler = (name: string, args?: Record<string, unknown>) => Promise<RpcResult> | RpcResult;

function database(options: {
  user?: { id: string; email?: string | null } | null;
  userError?: { message: string } | null;
  count?: number | null;
  conversation?: { status: string } | null;
  conversationError?: { message: string } | null;
  history?: Array<{ author_kind: string; body: string }>;
  rpc?: RpcHandler;
}): AssistantDatabase {
  let messageReads = 0;
  return {
    auth: {
      getUser: async () => ({
        data: {
          user:
            options.user === undefined
              ? { id: "user-1", email: "a@nutriland.invalid" }
              : options.user,
        },
        error: options.userError ?? null,
      }),
    },
    from(table: string) {
      const read = table === "messages" ? messageReads++ : 0;
      const query: AssistantQuery = {
        select: () => query,
        eq: () => query,
        gte: () => query,
        order: () => query,
        limit: () => query,
        maybeSingle: async () => ({
          data: options.conversation === undefined ? { status: "AI_ACTIVE" } : options.conversation,
          error: options.conversationError ?? null,
        }),
        then: (onfulfilled, onrejected) =>
          Promise.resolve(
            table === "messages" && read > 0
              ? { data: options.history ?? [], error: null }
              : { count: options.count ?? 0, data: [], error: null },
          ).then(onfulfilled, onrejected),
      };
      return query;
    },
    rpc: async (name, args) => options.rpc?.(name, args) ?? { data: { items: [] }, error: null },
  };
}

const base = {
  method: "POST",
  authorization: "Bearer token",
  model: "gemini-3.5-flash-lite",
  env: (name: string) => (name === "GEMINI_API_KEY" ? "test-key" : undefined),
};

describe("preflight del navegador", () => {
  it("responde 204 al origen público y conserva las cabeceras de Supabase", () => {
    const preflight = resolveAssistantTransport({
      method: "OPTIONS",
      origin: "https://nutriland-ai.vercel.app",
    });
    expect(preflight.status).toBe(204);
    expect(preflight.body).toBeNull();
    expect(preflight.headers["access-control-allow-origin"]).toBe(
      "https://nutriland-ai.vercel.app",
    );
    expect(preflight.headers["access-control-allow-headers"]).toContain("authorization");
    expect(preflight.headers["access-control-allow-headers"]).toContain("apikey");
    expect(preflight.headers["access-control-allow-headers"]).toContain("content-type");
    expect(JSON.stringify(preflight.headers)).not.toContain("*");
    for (const origin of ["http://localhost:5173", "http://127.0.0.1:5173"]) {
      expect(resolveAssistantTransport({ method: "OPTIONS", origin }).status).toBe(204);
    }
  });

  it("rechaza un origen desconocido y aplica CORS también al error y al éxito", () => {
    const rejected = resolveAssistantTransport({
      method: "OPTIONS",
      origin: "https://otro.example",
    });
    expect(rejected.status).toBe(403);
    expect(rejected.body).toContain("origin_not_allowed");
    expect(rejected.headers["access-control-allow-origin"]).toBeUndefined();
    const success = resolveAssistantTransport({
      method: "POST",
      origin: "https://nutriland-ai.vercel.app",
      outcomeStatus: 200,
      outcomeBody: { text: "respuesta" },
    });
    const failure = resolveAssistantTransport({
      method: "POST",
      origin: "https://nutriland-ai.vercel.app",
      outcomeStatus: 403,
      outcomeBody: { error: "ai_limited_to_controlled_accounts" },
    });
    expect(success.status).toBe(200);
    expect(failure.status).toBe(403);
    expect(success.headers["access-control-allow-origin"]).toBe("https://nutriland-ai.vercel.app");
    expect(failure.headers["access-control-allow-origin"]).toBe("https://nutriland-ai.vercel.app");
    expect(success.headers["content-type"]).toBe("application/json");
  });

  it("el manejador interno sigue rechazando OPTIONS si no hay preflight", async () => {
    expect(
      (
        await handleAssistantRequest({
          ...base,
          method: "OPTIONS",
          bodyText: null,
          clients: null,
        })
      ).status,
    ).toBe(405);
  });
});

describe("orígenes del asistente", () => {
  it("autoriza el sitio público y rechaza el resto", () => {
    const allowed = assistantCorsHeaders("https://nutriland-ai.vercel.app", undefined);
    expect(allowed?.["access-control-allow-origin"]).toBe("https://nutriland-ai.vercel.app");
    expect(allowed?.["access-control-allow-methods"]).toBe("POST, OPTIONS");
    expect(JSON.stringify(allowed)).not.toContain("*");
    expect(assistantCorsHeaders("https://otro.example", undefined)).toBeNull();
    expect(assistantCorsHeaders(null, undefined)).toEqual({});
    expect(
      assistantCorsHeaders("https://preview.example", "https://preview.example")?.[
        "access-control-allow-origin"
      ],
    ).toBe("https://preview.example");
    expect(assistantCorsHeaders("https://otro.example", "*")).toBeNull();
  });
});

describe("acceso de clientes autenticados", () => {
  it("mantiene la lista por defecto y abre el modo explícito sin llamar al modelo", async () => {
    const external = database({ user: { id: "user-1", email: "ana@tienda.pe" } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: "{}",
          clients: { user: external, service: external },
        })
      ).status,
    ).toBe(403);
    const opened = await handleAssistantRequest({
      ...base,
      env: (name: string) => (name === "AI_ACCESS_MODE" ? "authenticated_customer" : undefined),
      bodyText: "{}",
      clients: { user: external, service: external },
    });
    expect(opened.status).toBe(400);
    const owner = database({ user: { id: "owner-1", email: "74020389@continental.edu.pe" } });
    const additionalOnly = (name: string) =>
      name === "AI_ADDITIONAL_ALLOWED_EMAILS" ? "74020389@continental.edu.pe" : undefined;
    expect(
      (
        await handleAssistantRequest({
          ...base,
          env: additionalOnly,
          bodyText: "{}",
          clients: { user: owner, service: owner },
        })
      ).status,
    ).toBe(400);
    const classmate = database({ user: { id: "other-1", email: "otro@continental.edu.pe" } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          env: additionalOnly,
          bodyText: "{}",
          clients: { user: classmate, service: classmate },
        })
      ).status,
    ).toBe(403);
    const listed = database({ user: { id: "listed-1", email: "ana@tienda.pe" } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          env: (name: string) => (name === "AI_ALLOWED_EMAILS" ? "ana@tienda.pe" : undefined),
          bodyText: "{}",
          clients: { user: listed, service: listed },
        })
      ).status,
    ).toBe(400);
    const blank = database({ user: { id: "user-1", email: " " } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          env: (name: string) => (name === "AI_ACCESS_MODE" ? "authenticated_customer" : undefined),
          bodyText: JSON.stringify({
            conversationId: "c1",
            assistant: "commercial",
            message: "hola",
          }),
          clients: { user: blank, service: blank },
        })
      ).status,
    ).toBe(403);
  });
});

describe("solicitud del asistente", () => {
  it("rechaza método, sesión, configuración y cuerpo", async () => {
    expect(
      (await handleAssistantRequest({ ...base, method: "GET", bodyText: null, clients: null }))
        .status,
    ).toBe(405);
    expect(
      (
        await handleAssistantRequest({
          ...base,
          authorization: null,
          bodyText: "{}",
          clients: null,
        })
      ).body,
    ).toEqual({ error: "authentication_required" });
    expect((await handleAssistantRequest({ ...base, bodyText: "{}", clients: null })).status).toBe(
      500,
    );
    const blocked = database({ user: { id: "user-1", email: "ana@tienda.pe" } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: "{}",
          clients: { user: blocked, service: blocked },
        })
      ).status,
    ).toBe(403);
    const missing = database({ userError: { message: "expired" } });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: "{}",
          clients: { user: missing, service: missing },
        })
      ).status,
    ).toBe(401);
    const active = database({});
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: "{",
          clients: { user: active, service: active },
        })
      ).status,
    ).toBe(400);
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: JSON.stringify({ conversationId: "c1", assistant: "otro", message: "hola" }),
          clients: { user: active, service: active },
        })
      ).body,
    ).toEqual({ error: "invalid_assistant" });
  });

  it("limita la frecuencia y una conversación ajena", async () => {
    const limited = database({ count: 9 });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: JSON.stringify({
            conversationId: "c1",
            assistant: "commercial",
            message: "hola",
          }),
          clients: { user: limited, service: limited },
        })
      ).status,
    ).toBe(429);
    const forbidden = database({ conversation: null });
    expect(
      (
        await handleAssistantRequest({
          ...base,
          bodyText: JSON.stringify({
            conversationId: "c1",
            assistant: "commercial",
            message: "hola",
          }),
          clients: { user: forbidden, service: forbidden },
        })
      ).status,
    ).toBe(403);
  });

  it("responde una consulta médica sin llamar al proveedor", async () => {
    const calls: string[] = [];
    const store = database({
      rpc: async (name) => {
        calls.push(name);
        return { data: null, error: null };
      },
    });
    const outcome = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "necesito un diagnóstico",
      }),
      clients: { user: store, service: store },
      fetchImpl: async () => {
        throw new Error("no debe llamar a Gemini");
      },
    });
    expect(outcome.status).toBe(200);
    expect(outcome.body).toMatchObject({ medical: true, providerCalls: 0, model: null });
    expect(calls).toContain("append_assistant_message");
  });

  it("registra el handoff y distingue un fallo de uno duplicado", async () => {
    const failed = database({
      rpc: async (name) => ({
        data: null,
        error: name === "request_handoff" ? { message: "permission denied" } : null,
      }),
    });
    const failure = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "quiero hablar con una persona",
      }),
      clients: { user: failed, service: failed },
    });
    expect(failure.status).toBe(409);

    const duplicate = database({
      rpc: async (name) => ({
        data: null,
        error: name === "request_handoff" ? { message: "duplicate_handoff" } : null,
      }),
    });
    const kept = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "quiero hablar con una persona",
      }),
      clients: { user: duplicate, service: duplicate },
    });
    expect(kept.status).toBe(200);
  });

  it("traduce cuota, proveedor apagado y una herramienta seguida de texto", async () => {
    const quota = database({
      rpc: async (name) => ({
        data: null,
        error: name === "reserve_ai_call" ? { message: "ai_quota" } : null,
      }),
    });
    const limited = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "precio",
      }),
      clients: { user: quota, service: quota },
    });
    expect(limited.body).toMatchObject({ providerCalls: 0 });
    expect(JSON.stringify(limited.body)).toContain("cuota");

    const disabled = database({});
    const off = await handleAssistantRequest({
      ...base,
      env: () => undefined,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "precio",
      }),
      clients: { user: disabled, service: disabled },
    });
    expect(JSON.stringify(off.body)).toContain("no está disponible");

    let round = 0;
    const recorded: string[] = [];
    const store = database({
      history: [{ author_kind: "customer", body: "antes" }],
      rpc: async (name) => {
        recorded.push(name);
        if (name === "append_assistant_message")
          return { data: null, error: { message: "write failed" } };
        if (name === "search_products")
          return { data: { items: [{ slug: "creatina" }] }, error: null };
        return { data: null, error: null };
      },
    });
    const answered = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "creatina",
      }),
      clients: { user: store, service: store },
      fetchImpl: async () => {
        round += 1;
        const parts =
          round === 1
            ? [{ functionCall: { name: "search_products", args: { query: "creatina" } } }]
            : [{ thought: true, text: "oculto" }, { text: "Encontré creatina." }];
        return new Response(JSON.stringify({ candidates: [{ content: { parts } }] }), {
          status: 200,
        });
      },
    });
    expect(answered.status).toBe(409);
    expect(recorded).toContain("search_products");
    expect(recorded).toContain("record_tool_execution");
  });

  it("trata un HTTP 429 y un resumen de conversación", async () => {
    const limited = database({});
    const quota = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "precio",
      }),
      clients: { user: limited, service: limited },
      fetchImpl: async () => new Response("{}", { status: 429 }),
    });
    expect(JSON.stringify(quota.body)).toContain("cuota");

    const store = database({
      rpc: async (name) => {
        if (name === "append_assistant_message") return { data: null, error: null };
        return { data: [{ author_kind: "customer", body: "ana@tienda.pe" }], error: null };
      },
    });
    let round = 0;
    const summary = await handleAssistantRequest({
      ...base,
      bodyText: JSON.stringify({
        conversationId: "c1",
        assistant: "commercial",
        message: "resume",
      }),
      clients: { user: store, service: store },
      fetchImpl: async () => {
        round += 1;
        const parts =
          round === 1
            ? [{ functionCall: { name: "summarize_conversation", args: {} } }]
            : [{ text: "Resumen listo." }];
        return new Response(JSON.stringify({ candidates: [{ content: { parts } }] }), {
          status: 200,
        });
      },
    });
    expect(summary.status).toBe(200);
    expect(summary.body).toMatchObject({ text: "Resumen listo.", providerCalls: 2 });
  });
});
