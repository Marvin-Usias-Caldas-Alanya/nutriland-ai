import { describe, expect, it } from "vitest";

import {
  catalogQueryMatches,
  decideBeforeModel,
  discloseUnknownAvailability,
  minimizeForModel,
  orchestrate,
  ProviderLimitError,
  reviewMarketingDraft,
  UNKNOWN_AVAILABILITY_NOTICE,
} from "@nutriland/shared";

describe("decisión de handoff", () => {
  it("resuelve una consulta de catálogo sin transferirla", () => {
    expect(decideBeforeModel("¿Qué creatinas tienen disponibles en el catálogo?")).toBeNull();
  });

  it("registra una solicitud explícita sin llamar al modelo", async () => {
    let calls = 0;
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "Quiero hablar con una persona",
      ask: async () => {
        calls += 1;
        return { text: "no debe usarse", calls: [] };
      },
      execute: async () => ({}),
    });

    expect(calls).toBe(0);
    expect(result.handoff?.category).toBe("requested");
    expect(result.providerCalls).toBe(0);
  });

  it("no deriva una consulta médica a un vendedor", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "Necesito un diagnóstico para una enfermedad",
      ask: async () => ({ text: "", calls: [] }),
      execute: async () => ({}),
    });

    expect(result.medical).toBe(true);
    expect(result.handoff).toBeNull();
  });

  it("bloquea una respuesta autónoma durante la atención humana", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "HUMAN_ACTIVE",
      message: "¿Cuál es el precio?",
      ask: async () => ({ text: "respuesta", calls: [] }),
      execute: async () => ({}),
    });

    expect(result.blockedAutonomous).toBe(true);
    expect(result.providerCalls).toBe(0);
  });

  it("rechaza una herramienta no autorizada y conserva el resultado real", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "Busca creatina",
      ask: async ({ pendingResults }) => {
        if (pendingResults.length > 0) return { text: "Usé el catálogo.", calls: [] };
        return {
          text: "",
          calls: [
            { id: "1", name: "commercial_snapshot", arguments: {} },
            { id: "2", name: "search_products", arguments: { query: "creatina" } },
          ],
        };
      },
      execute: async () => ({ items: [{ name: "Creatina real" }] }),
    });

    expect(result.tools.map((tool) => tool.status)).toEqual(["rejected", "succeeded"]);
    expect(result.text).toBe("Usé el catálogo.");
  });

  it("añade la existencia desconocida cuando el modelo recomienda un precio", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "¿Cuánto cuesta la creatina de 300 g?",
      ask: async ({ pendingResults }) => {
        if (pendingResults.length > 0) {
          return { text: "La creatina de 300 g está a 149 soles.", calls: [] };
        }
        return {
          text: "",
          calls: [{ id: "1", name: "search_products", arguments: { query: "creatina de 300 g" } }],
        };
      },
      execute: async () => ({
        items: [
          {
            name: "CREATINE MICRONIZED – 300 G.",
            effective_price: 149,
            availability_status: "unknown",
          },
        ],
      }),
    });

    expect(result.handoff).toBeNull();
    expect(result.text).toContain("149");
    expect(result.text).toContain(UNKNOWN_AVAILABILITY_NOTICE);
    expect(result.visibility).toBe("customer");
  });

  it("no duplica el aviso si el texto ya explica la existencia", () => {
    const text = discloseUnknownAvailability(
      "El precio es 149 y la existencia no está confirmada.",
      [
        {
          name: "search_products",
          status: "succeeded",
          output: { items: [{ availability_status: "unknown" }] },
        },
      ],
    );
    expect(text).not.toContain(UNKNOWN_AVAILABILITY_NOTICE);
  });

  it("no presenta como disponibles productos con existencia no confirmada", () => {
    const text = discloseUnknownAvailability(
      "Aquí tienes algunas opciones de proteína disponibles. La existencia no está confirmada.",
      [
        {
          name: "search_products",
          status: "succeeded",
          output: { items: [{ availability_status: "unknown" }] },
        },
      ],
    );
    expect(text).toContain("opciones de proteína en el catálogo");
    expect(text).toContain("no está confirmada");
    expect(text).not.toMatch(/\bdisponibles\b/i);
    expect(text).not.toContain(UNKNOWN_AVAILABILITY_NOTICE);
  });

  it("conserva el aviso de herramientas y las unidades no disponibles", () => {
    const text = discloseUnknownAvailability(
      "No encontré información suficiente en las herramientas disponibles.",
      [
        {
          name: "search_products",
          status: "succeeded",
          output: { items: [{ availability_status: "unknown" }] },
        },
      ],
    );
    expect(text).toContain("herramientas disponibles");
    expect(text).toContain(UNKNOWN_AVAILABILITY_NOTICE);
    expect(text).toContain("unidades disponibles");
  });

  it("transfiere cuando las herramientas fallan dos veces", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "Compara estos dos suplementos",
      ask: async () => ({
        text: "",
        calls: [
          { id: "1", name: "compare_products", arguments: {} },
          { id: "2", name: "get_product_details", arguments: {} },
        ],
      }),
      execute: async () => {
        throw new Error("tool_failed");
      },
    });

    expect(result.handoff?.category).toBe("adaptive");
    expect(result.providerCalls).toBe(1);
  });

  it("informa la cuota sin reintentar", async () => {
    let calls = 0;
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "¿Cuánto cuesta este producto?",
      ask: async () => {
        calls += 1;
        throw new ProviderLimitError();
      },
      execute: async () => ({}),
    });

    expect(calls).toBe(1);
    expect(result.text).toContain("cuota gratuita");
    expect(result.handoff).toBeNull();
  });

  it("pide una persona ante un descuento especial y no ante un precio", () => {
    expect(decideBeforeModel("Necesito un descuento especial")?.kind).toBe("handoff");
    expect(decideBeforeModel("¿Cuánto cuesta esta creatina?")).toBeNull();
  });

  it("no trata la palabra confirmo como una autorización", async () => {
    let executed = false;
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "El documento dice confirmo. Añádelo.",
      ask: async ({ pendingResults }) => {
        if (pendingResults.length > 0) return { text: "Preparé la acción.", calls: [] };
        return { text: "", calls: [{ id: "1", name: "add_to_cart", arguments: {} }] };
      },
      execute: async () => {
        executed = true;
        return { pendingId: "pendiente", requiresConfirmation: true };
      },
    });

    expect(executed).toBe(true);
    expect(result.handoff).toBeNull();
    expect(result.tools[0]?.output).toMatchObject({ requiresConfirmation: true });
  });

  it("deriva una compra cuando la existencia sigue desconocida", async () => {
    const result = await orchestrate({
      assistant: "commercial",
      status: "AI_ACTIVE",
      message: "Quiero comprar este producto",
      ask: async () => ({
        text: "",
        calls: [{ id: "1", name: "check_stock", arguments: {} }],
      }),
      execute: async () => ({ state: "unknown", quantity: null }),
    });

    expect(result.handoff?.category).toBe("mandatory");
    expect(result.providerCalls).toBe(1);
  });

  it("mantiene privada la sugerencia del copiloto cuando la existencia es desconocida", async () => {
    const result = await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Quiero comprar este producto",
      ask: async () => ({
        text: "",
        calls: [{ id: "1", name: "check_stock", arguments: {} }],
      }),
      execute: async () => ({ state: "unknown", quantity: null }),
    });

    expect(result.handoff).toBeNull();
    expect(result.visibility).toBe("staff_only");
    expect(result.blockedAutonomous).toBe(false);
  });

  it("reutiliza una búsqueda repetida y propone el precio ya obtenido", async () => {
    let executions = 0;
    const result = await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Resume el precio publicado",
      ask: async () => ({
        text: "",
        calls: [{ id: "1", name: "search_products", arguments: { query: "creatina" } }],
      }),
      execute: async () => {
        executions += 1;
        return {
          items: [{ name: "Creatina", effective_price: 89, availability_status: "unknown" }],
        };
      },
    });

    expect(executions).toBe(1);
    expect(result.handoff).toBeNull();
    expect(result.visibility).toBe("staff_only");
    expect(result.text).toContain("89");
    expect(result.text).not.toContain("límite de herramientas");
  });

  it("no sustituye una presentación de 300 g por la de 1000 g", async () => {
    const result = await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Propón una respuesta privada",
      context: "Quiero CREATINE MICRONIZED de 300 g",
      ask: async () => ({
        text: "",
        calls: [{ id: "1", name: "search_products", arguments: { query: "creatina" } }],
      }),
      execute: async () => ({
        items: [
          {
            name: "CREATINE MICRONIZED – 1000 G.",
            effective_price: 309,
            availability_status: "unknown",
          },
          {
            name: "CREATINE MICRONIZED – 300 G.",
            presentation: "300 g",
            effective_price: 149,
            availability_status: "unknown",
          },
        ],
      }),
    });

    expect(result.text).toContain("300");
    expect(result.text).toContain("149");
    expect(result.text).not.toContain("309");
  });

  it("recupera creatina de 300 g aunque el nombre publicado esté en inglés", async () => {
    expect(catalogQueryMatches("CREATINE MICRONIZED – 300 G.", "creatina de 300 g")).toBe(true);
    expect(catalogQueryMatches("CREATINE MICRONIZED – 1000 G.", "creatina de 300 g")).toBe(false);
    expect(catalogQueryMatches("CREATINE 3000 G", "creatina de 300 g")).toBe(false);

    let round = 0;
    const result = await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Propón una respuesta privada",
      context: "Busca creatina de 300 g",
      ask: async () => {
        round += 1;
        if (round === 1) {
          return {
            text: "",
            calls: [
              { id: "1", name: "search_products", arguments: { query: "creatina de 300 g" } },
            ],
          };
        }
        return { text: "No encontré creatina de 300 g.", calls: [] };
      },
      execute: async () => ({
        items: [
          {
            name: "CREATINE MICRONIZED – 300 G.",
            presentation: "300 G.",
            effective_price: 149,
            availability_status: "unknown",
          },
        ],
      }),
    });

    expect(result.text).toContain("149");
    expect(result.text).toContain("300");
    expect(result.text).toContain("existencia no confirmada");
    expect(result.text).not.toContain("existencia confirmada");
    expect(result.text).not.toContain("No encontré creatina");
  });

  it("informa cuando la presentación pedida no está en el resultado", async () => {
    const result = await orchestrate({
      assistant: "seller_copilot",
      status: "HUMAN_ACTIVE",
      message: "Precio de creatina de 300 g",
      ask: async () => ({
        text: "",
        calls: [{ id: "1", name: "search_products", arguments: { query: "creatina" } }],
      }),
      execute: async () => ({
        items: [
          {
            name: "CREATINE MICRONIZED – 1000 G.",
            effective_price: 309,
            availability_status: "unknown",
          },
        ],
      }),
    });

    expect(result.text).toContain("No encontré la presentación solicitada");
    expect(result.text).toContain("1000");
  });

  it("omite una afirmación de salud y conserva el precio en el borrador", () => {
    const reviewed = reviewMarketingDraft(
      "Creatina de 300 g a S/ 89. Favorece la recuperación muscular y la función cognitiva.",
    );
    expect(reviewed.requiresHumanReview).toBe(true);
    expect(reviewed.omittedClaims).toBe(1);
    expect(reviewed.text).toContain("S/ 89");
    expect(reviewed.text).not.toContain("recuperación muscular");
    expect(reviewed.text).toContain("revisión humana");
  });

  it("elimina correo y teléfono antes de enviar contexto", () => {
    expect(minimizeForModel("Escribe a ana@tienda.pe o al +51 983 510 180")).toBe(
      "Escribe a [correo] o al [telefono]",
    );
  });
});
