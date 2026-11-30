import type { HandoffCategory } from "../conversations/lifecycle.ts";
import type { AiAssistantCode, AiToolName } from "./tools.ts";

export const ASSISTANT_TOOLS: Record<AiAssistantCode, readonly AiToolName[]> = {
  commercial: [
    "search_products",
    "get_product_details",
    "check_stock",
    "get_current_price",
    "compare_products",
    "get_promotions",
    "calculate_cart_total",
    "add_to_cart",
    "get_order_status",
    "search_knowledge_base",
    "request_human_handoff",
    "request_stock_confirmation",
  ],
  marketing: [
    "search_products",
    "get_product_details",
    "get_current_price",
    "search_knowledge_base",
    "generate_social_content",
  ],
  seller_copilot: [
    "search_products",
    "get_product_details",
    "check_stock",
    "get_current_price",
    "search_knowledge_base",
    "summarize_conversation",
  ],
  administrative: ["commercial_snapshot", "search_knowledge_base", "search_products"],
};

export type EarlyDecision =
  { kind: "medical" } | { kind: "handoff"; category: HandoffCategory; reason: string } | null;

const REQUESTED =
  /quiero (hablar|conversar) con (una )?(persona|asesor|vendedor)|atenci[oó]n humana|hablar con alguien/i;
const MANDATORY =
  /mayorista|descuento especial|devoluci[oó]n|reclamo|incidencia de pago|pago rechazado/i;
const MEDICAL =
  /diagn[oó]stico|enfermedad|embarazo|receta m[eé]dica|tratamiento m[eé]dico|dosis m[eé]dica/i;

export function decideBeforeModel(message: string): EarlyDecision {
  if (MEDICAL.test(message)) return { kind: "medical" };
  if (REQUESTED.test(message)) {
    return {
      kind: "handoff",
      category: "requested",
      reason: "El cliente solicitó atención de una persona.",
    };
  }
  if (MANDATORY.test(message)) {
    return {
      kind: "handoff",
      category: "mandatory",
      reason: "La solicitud requiere una decisión humana autorizada.",
    };
  }
  return null;
}

export function stockNeedsHuman(message: string, toolOutput: unknown): boolean {
  const serialized = JSON.stringify(toolOutput);
  const unknown =
    serialized.includes('"state":"unknown"') || serialized.includes('"state": "unknown"');
  return unknown && /compr|existenc|stock|pedido|confirmar/i.test(message);
}

export function minimizeForModel(value: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) return value;
  if (value.startsWith("https://") || value.startsWith("http://")) return value.slice(0, 2000);
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[correo]")
    .replace(/(?:\+\d{1,3}[\s-]?)?(?:\d[\s-]?){8,12}\d/g, "[telefono]")
    .replace(/\b\d{8}\b/g, "[documento]")
    .slice(0, 2000);
}

const UNVERIFIED_HEALTH_CLAIM =
  /recuperaci[oó]n muscular|funci[oó]n cognitiva|masa muscular|estado de [aá]nimo|diagn[oó]stico|tratamiento|cura\b|enfermedad/i;

export function reviewMarketingDraft(text: string): {
  text: string;
  omittedClaims: number;
  requiresHumanReview: true;
} {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
  const kept = sentences.filter((sentence) => !UNVERIFIED_HEALTH_CLAIM.test(sentence));
  const omittedClaims = sentences.length - kept.length;
  const body = kept.join(" ");
  const notice =
    "Borrador para revisión humana. No está aprobado ni publicado. Las afirmaciones de salud no confirmadas se omiten.";
  return {
    text: body.length > 0 ? `${notice} ${body}` : notice,
    omittedClaims,
    requiresHumanReview: true,
  };
}

export function toolAllowed(assistant: AiAssistantCode, tool: string): tool is AiToolName {
  return (ASSISTANT_TOOLS[assistant] as readonly string[]).includes(tool);
}
