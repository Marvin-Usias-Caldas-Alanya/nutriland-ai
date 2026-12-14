import { describe, expect, it } from "vitest";

import {
  assembleAssistantReply,
  interpretModelParts,
  minimizeForModel,
  modelAccessAllowed,
  modelPrompt,
  orchestrate,
  planToolCall,
  quotaFailure,
  rateLimitExceeded,
  recentContext,
  safeDetail,
  scrubForModel,
  slugify,
  stripHtml,
  validateAssistantRequest,
} from "@nutriland/shared";

describe("lógica del asistente independiente del entorno", () => {
  it("admite cuentas controladas y rechaza un correo externo", () => {
    expect(modelAccessAllowed("cliente@nutriland.invalid", "")).toBe(true);
    expect(modelAccessAllowed("Ana@Tienda.pe", "ana@tienda.pe")).toBe(true);
    expect(modelAccessAllowed("ana@tienda.pe", "")).toBe(false);
    expect(modelAccessAllowed("ana@tienda.pe", "", "authenticated_customer")).toBe(true);
    expect(modelAccessAllowed("  ", "", "authenticated_customer")).toBe(false);
    expect(modelAccessAllowed("ana@tienda.pe", "", "otro")).toBe(false);
  });

  it("combina la lista original y la adicional sin abrir el resto de correos", () => {
    const original = "ana@tienda.pe, otra@tienda.pe";
    const additional = "74020389@continental.edu.pe";
    expect(modelAccessAllowed("Ana@Tienda.pe", original, "allowlist", "")).toBe(true);
    expect(modelAccessAllowed("otra@tienda.pe", original, "allowlist", additional)).toBe(true);
    expect(
      modelAccessAllowed("74020389@CONTINENTAL.edu.pe", original, "allowlist", additional),
    ).toBe(true);
    expect(modelAccessAllowed("74020389@continental.edu.pe", "", "allowlist", additional)).toBe(
      true,
    );
    expect(modelAccessAllowed("otro@continental.edu.pe", original, "allowlist", additional)).toBe(
      false,
    );
    expect(modelAccessAllowed("cliente@nutriland.invalid", "", "allowlist", "")).toBe(true);
    expect(modelAccessAllowed("ana@tienda.pe", "", "allowlist", additional)).toBe(false);
  });

  it("valida el cuerpo y el límite de mensajes", () => {
    expect(
      validateAssistantRequest({
        conversationId: "c1",
        assistant: "commercial",
        message: "  hola  ",
      }),
    ).toEqual({
      conversationId: "c1",
      assistant: "commercial",
      message: "hola",
    });
    expect(
      validateAssistantRequest({ conversationId: "", assistant: "commercial", message: "hola" }),
    ).toEqual({
      error: "invalid_body",
    });
    expect(
      validateAssistantRequest({ conversationId: "c1", assistant: "otro", message: "hola" }),
    ).toEqual({
      error: "invalid_assistant",
    });
    expect(rateLimitExceeded(9)).toBe(true);
    expect(rateLimitExceeded(null)).toBe(false);
    expect(quotaFailure("ai_quota")).toBe("limit");
    expect(quotaFailure("otro")).toBe("unavailable");
  });

  it("prepara el contexto, las herramientas y la respuesta pública", () => {
    const prior = recentContext(
      [
        { author_kind: "customer", body: "Quiero 300 g" },
        { author_kind: "customer", body: "mensaje actual" },
      ],
      "mensaje actual",
    );
    expect(prior).toBe("customer: Quiero 300 g");
    expect(modelPrompt(prior, "ana@tienda.pe")).toContain("[correo]");
    expect(modelPrompt("", "precio")).toContain("Mensaje actual:");

    expect(
      planToolCall("search_products", { query: "creatina", maxPrice: 100 }, "c1"),
    ).toMatchObject({
      kind: "rpc",
      name: "search_products",
    });
    expect(planToolCall("add_to_cart", { variantId: "v1" }, "c1")).toMatchObject({
      args: { p_quantity: 1 },
    });
    expect(planToolCall("summarize_conversation", {}, "c1")).toEqual({ kind: "history" });

    const interpreted = interpretModelParts([
      { thought: true, text: "oculto" },
      { text: "visible", functionCall: { name: "search_products", args: { query: "creatina" } } },
    ]);
    expect(interpreted.text).toBe("visible");
    expect(interpreted.calls).toEqual([
      { id: "0", name: "search_products", arguments: { query: "creatina" } },
    ]);

    const reply = assembleAssistantReply({
      assistant: "marketing",
      model: "gemini-3.5-flash-lite",
      result: {
        text: "Creatina de 300 g a S/ 89. Favorece la recuperación muscular.",
        providerCalls: 1,
        handoff: null,
        blockedAutonomous: false,
        medical: false,
        visibility: "customer",
        tools: [
          {
            name: "search_products",
            status: "succeeded",
            output: {
              pendingId: "p1",
              items: [{ name: "Creatina 300 g" }, { name: "extra" }],
            },
          },
        ],
      },
    });
    expect(reply.save).toBe(true);
    expect(reply.body.text).toContain("S/ 89");
    expect(reply.body.text).not.toContain("recuperación muscular");
    expect(reply.body.products).toHaveLength(2);
    expect(reply.body.model).toBe("gemini-3.5-flash-lite");
  });

  it("redacta datos personales y conserva un identificador", () => {
    expect(minimizeForModel("11111111-1111-4111-8111-111111111111")).toBe(
      "11111111-1111-4111-8111-111111111111",
    );
    expect(scrubForModel({ note: "ana@tienda.pe", nested: ["+51 983 510 180"] })).toEqual({
      note: "[correo]",
      nested: ["[telefono]"],
    });
    const secret = "a".repeat(48);
    expect(safeDetail(`fallo ${secret}\nsegunda`)).toBe("fallo [redacted]");
    expect(minimizeForModel("a".repeat(3000)).length).toBeLessThanOrEqual(2000);
  });

  it("normaliza slugs y retira etiquetas sin retroceso exponencial", () => {
    expect(slugify("Creatina 300 g")).toBe("creatina-300-g");
    expect(slugify("Ácido")).toBe("acido");
    expect(stripHtml("<p>Precio</p><span>publicado</span>")).toBe("Precio publicado");
    expect(stripHtml(`${"<".repeat(2000)}sin cierre`)).toContain("sin cierre");
  });

  it("identifica una búsqueda repetida aunque el orden de las claves cambie", async () => {
    let executions = 0;
    await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Precio",
      ask: async () => ({
        text: "",
        calls: [
          { id: "1", name: "search_products", arguments: { query: "creatina", limit: 1 } },
          { id: "2", name: "search_products", arguments: { limit: 1, query: "creatina" } },
        ],
      }),
      execute: async () => {
        executions += 1;
        return {
          items: [{ name: "Creatina", effective_price: 89, availability_status: "unknown" }],
        };
      },
    });
    expect(executions).toBe(1);
  });
});
