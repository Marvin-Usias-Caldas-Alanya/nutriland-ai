import type { ConversationStatus } from "../conversations/lifecycle.ts";
import type { HandoffCategory } from "../conversations/lifecycle.ts";
import { ASSISTANT_TOOLS, decideBeforeModel, stockNeedsHuman, toolAllowed } from "./policy.ts";
import type { AiAssistantCode, AiToolName } from "./tools.ts";

export const MAX_TOOL_ROUNDS = 3;

export class ProviderLimitError extends Error {
  constructor() {
    super("provider_quota");
  }
}

export class ProviderUnavailableError extends Error {
  constructor() {
    super("provider_unavailable");
  }
}

export type ToolCall = {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
};

export type ProviderResponse = {
  text: string;
  calls: ToolCall[];
};

export type ToolRecord = {
  name: string;
  status: "succeeded" | "rejected" | "failed";
  output: unknown;
};

export type OrchestratorResult = {
  text: string;
  providerCalls: number;
  handoff: { category: HandoffCategory; reason: string } | null;
  blockedAutonomous: boolean;
  medical: boolean;
  visibility: "customer" | "staff_only";
  tools: ToolRecord[];
};

export type ProviderAsk = (input: {
  tools: readonly AiToolName[];
  message: string;
  pendingResults: ToolRecord[];
}) => Promise<ProviderResponse>;

const MEDICAL_TEXT =
  "No puedo orientar diagnósticos, dosis ni tratamientos. Consulta a un profesional de la salud. Un vendedor de la tienda no reemplaza esa atención.";
const QUOTA_TEXT =
  "La cuota gratuita del asistente se alcanzó. El catálogo, los pedidos y la atención humana siguen disponibles.";
const UNAVAILABLE_TEXT =
  "El asistente no está disponible en este momento. Puedes solicitar atención humana y la conversación se conserva.";

export async function orchestrate(input: {
  assistant: AiAssistantCode;
  status: ConversationStatus;
  message: string;
  context?: string;
  ask: ProviderAsk;
  execute: (name: AiToolName, args: Record<string, unknown>) => Promise<unknown>;
}): Promise<OrchestratorResult> {
  const staffOnly = input.assistant === "seller_copilot";
  if (input.status === "HUMAN_ACTIVE" && !staffOnly) {
    return {
      text: "",
      providerCalls: 0,
      handoff: null,
      blockedAutonomous: true,
      medical: false,
      visibility: "customer",
      tools: [],
    };
  }

  const early = decideBeforeModel(input.message);
  if (early?.kind === "medical") {
    return {
      text: MEDICAL_TEXT,
      providerCalls: 0,
      handoff: null,
      blockedAutonomous: false,
      medical: true,
      visibility: "customer",
      tools: [],
    };
  }
  if (early?.kind === "handoff") {
    if (staffOnly) {
      return done(
        "La solicitud requiere atención humana. Redacta la respuesta; no se envía sola al cliente.",
        0,
        [],
        true,
      );
    }
    return emptyHandoff(early.category, early.reason);
  }

  const tools = ASSISTANT_TOOLS[input.assistant];
  const records: ToolRecord[] = [];
  const seen = new Map<string, unknown>();
  let providerCalls = 0;
  let pending: ToolRecord[] = [];

  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
      const response = await input.ask({ tools, message: input.message, pendingResults: pending });
      providerCalls += 1;
      pending = [];
      if (response.calls.length === 0) {
        return done(response.text, providerCalls, records, staffOnly);
      }

      for (const call of response.calls) {
        const signature = toolSignature(call.name, call.arguments);
        const previous = seen.get(signature);
        if (previous !== undefined) {
          records.push({ name: call.name, status: "succeeded", output: previous });
          continue;
        }
        if (!toolAllowed(input.assistant, call.name)) {
          records.push({
            name: call.name,
            status: "rejected",
            output: { error: "tool_forbidden" },
          });
          continue;
        }
        try {
          const output = await input.execute(call.name, call.arguments);
          seen.set(signature, output);
          records.push({ name: call.name, status: "succeeded", output });
          if (stockNeedsHuman(input.message, output)) {
            if (staffOnly) {
              return done(
                "La existencia no está confirmada. Indícalo así y no cierres la venta.",
                providerCalls,
                records,
                true,
              );
            }
            return {
              ...emptyHandoff(
                "mandatory",
                "La existencia no está confirmada y la operación requiere a una persona.",
              ),
              providerCalls,
              tools: records,
            };
          }
        } catch {
          records.push({ name: call.name, status: "failed", output: { error: "tool_failed" } });
        }
      }

      pending = records.slice(-response.calls.length);
      if (records.filter((record) => record.status === "failed").length >= 2) {
        if (staffOnly) {
          return done(
            "Las herramientas no completaron la consulta. Mantén la atención humana.",
            providerCalls,
            records,
            true,
          );
        }
        return {
          ...emptyHandoff("adaptive", "Las herramientas no pudieron completar la solicitud."),
          providerCalls,
          tools: records,
        };
      }
    }
  } catch (error) {
    if (error instanceof ProviderLimitError) {
      return done(QUOTA_TEXT, providerCalls, records, staffOnly);
    }
    if (error instanceof ProviderUnavailableError) {
      return done(UNAVAILABLE_TEXT, providerCalls, records, staffOnly);
    }
    throw error;
  }

  if (staffOnly) {
    return done(
      staffSuggestion(records, `${input.context ?? ""}\n${input.message}`),
      providerCalls,
      records,
      true,
    );
  }
  return {
    ...emptyHandoff("adaptive", "La solicitud superó el límite de herramientas."),
    providerCalls,
    tools: records,
  };
}

function toolSignature(name: string, args: Record<string, unknown>): string {
  return `${name}:${Object.keys(args)
    .sort((left, right) => left.localeCompare(right, "en"))
    .map((key) => `${key}=${JSON.stringify(args[key])}`)
    .join("&")}`;
}

const PRESENTATION_UNITS = ["kg", "ml", "unidades", "unidad", "g", "l"] as const;

function presentationToken(text: string): { amount: string; unit: string } | null {
  const source = text.toLowerCase();
  for (let index = 0; index < source.length; index += 1) {
    if (source[index] < "0" || source[index] > "9") continue;
    let end = index;
    while (end < source.length && source[end] >= "0" && source[end] <= "9") end += 1;
    if (
      (source[end] === "." || source[end] === ",") &&
      source[end + 1] >= "0" &&
      source[end + 1] <= "9"
    ) {
      end += 1;
      while (end < source.length && source[end] >= "0" && source[end] <= "9") end += 1;
    }
    let cursor = end;
    while (source[cursor] === " ") cursor += 1;
    const unit = PRESENTATION_UNITS.find((candidate) => source.startsWith(candidate, cursor));
    if (unit) return { amount: source.slice(index, end).replace(",", "."), unit };
    index = Math.max(end - 1, index);
  }
  return null;
}

function matchesPresentation(
  item: Record<string, unknown>,
  token: { amount: string; unit: string },
) {
  const haystack = `${item.name ?? ""} ${item.presentation ?? ""}`.toLowerCase();
  const unit = token.unit.startsWith("unidad") ? "unidad" : token.unit;
  return haystack.includes(token.amount) && haystack.includes(unit);
}

function plain(value: unknown): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

function describeItem(item: Record<string, unknown>): string {
  const name = typeof item.name === "string" ? item.name : "Producto publicado";
  const presentation = typeof item.presentation === "string" ? ` ${item.presentation}` : "";
  const price = plain(item.effective_price ?? item.price_pen ?? item.pricePen) || "no informado";
  const availability =
    typeof item.availability_status === "string" ? item.availability_status : "unknown";
  return `${name}${presentation}. Precio publicado: ${price} PEN. Existencia: ${availability}.`;
}

function describeTool(output: unknown, request: string): string {
  if (!output || typeof output !== "object") return "";
  const record = output as Record<string, unknown>;
  const items = (Array.isArray(record.items) ? record.items : []).filter(
    (item): item is Record<string, unknown> => Boolean(item) && typeof item === "object",
  );
  if (items.length > 0) {
    const token = presentationToken(request);
    const chosen = token ? items.filter((item) => matchesPresentation(item, token)) : items;
    if (token && chosen.length === 0) {
      return `No encontré la presentación solicitada de ${token.amount} ${token.unit}. Alternativas: ${items
        .slice(0, 3)
        .map((item) => describeItem(item))
        .join(" ")}`;
    }
    return describeItem(chosen[0] ?? items[0] ?? {});
  }
  const price = record.pricePen ?? record.effective_price ?? record.unit_price_pen;
  if (price !== undefined) return `Precio publicado: ${plain(price) || "no informado"} PEN.`;
  if ("salesCount" in record) {
    return `Productos publicados: ${plain(record.publishedProducts)}. Ventas empresariales: ${plain(record.salesCount)}. Pruebas excluidas: ${plain(record.fixtureSalesExcluded) || "0"}.`;
  }
  return "";
}

function staffSuggestion(records: ToolRecord[], request: string): string {
  const summary = records
    .filter((record) => record.status === "succeeded")
    .map((record) => describeTool(record.output, request))
    .find((item) => item.length > 0);
  if (!summary) {
    return "No hay un precio publicado en las herramientas. Confírmalo en el catálogo antes de responder; esta nota no se envía al cliente.";
  }
  return `Propuesta privada, sin enviar al cliente. ${summary} Confirma el dato antes de responder.`;
}

function emptyHandoff(category: HandoffCategory, reason: string): OrchestratorResult {
  return {
    text: "Tu solicitud quedó registrada para atención humana. No hay un tiempo de espera confirmado.",
    providerCalls: 0,
    handoff: { category, reason },
    blockedAutonomous: false,
    medical: false,
    visibility: "customer",
    tools: [],
  };
}

function done(
  text: string,
  providerCalls: number,
  tools: ToolRecord[],
  staffOnly: boolean,
): OrchestratorResult {
  return {
    text: text.trim() || "No encontré información suficiente en las herramientas disponibles.",
    providerCalls,
    handoff: null,
    blockedAutonomous: false,
    medical: false,
    visibility: staffOnly ? "staff_only" : "customer",
    tools,
  };
}
