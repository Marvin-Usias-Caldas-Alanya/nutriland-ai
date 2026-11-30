import { ASSISTANT_TOOLS, decideBeforeModel, stockNeedsHuman, toolAllowed } from "./policy.ts";
import type { AiAssistantCode, AiToolName } from "./tools.ts";

type ConversationStatus =
  | "AI_ACTIVE"
  | "HANDOFF_REQUESTED"
  | "QUEUED"
  | "ASSIGNED"
  | "HUMAN_ACTIVE"
  | "RESOLVED"
  | "AI_RESUMED"
  | "CLOSED";
type HandoffCategory = "mandatory" | "adaptive" | "requested";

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
      "La consulta superó el límite de herramientas. Mantén la atención humana.",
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
