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

function isDigit(character: string | undefined): boolean {
  return character !== undefined && character >= "0" && character <= "9";
}

function isHex(character: string): boolean {
  return (
    isDigit(character) ||
    (character >= "a" && character <= "f") ||
    (character >= "A" && character <= "F")
  );
}

function isUuid(value: string): boolean {
  if (value.length !== 36) return false;
  for (let index = 0; index < value.length; index += 1) {
    const dash = index === 8 || index === 13 || index === 18 || index === 23;
    if (dash) {
      if (value[index] !== "-") return false;
      continue;
    }
    const character = value[index];
    if (!character || !isHex(character)) return false;
  }
  return true;
}

function redactEmails(value: string): string {
  let result = "";
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] !== "@") {
      result += value[index];
      continue;
    }
    let local = index - 1;
    while (local >= 0 && /[A-Za-z0-9._%+-]/.test(value[local] ?? "")) local -= 1;
    local += 1;
    let domain = index + 1;
    let dot = -1;
    while (domain < value.length && /[A-Za-z0-9.-]/.test(value[domain] ?? "")) {
      if (value[domain] === ".") dot = domain;
      domain += 1;
    }
    if (local < index && dot > index + 1 && domain - dot - 1 >= 2) {
      result = result.slice(0, result.length - (index - local)) + "[correo]";
      index = domain - 1;
      continue;
    }
    result += "@";
  }
  return result;
}

function redactPhones(value: string): string {
  let result = "";
  let index = 0;
  while (index < value.length) {
    const character = value[index];
    if (character !== "+" && !isDigit(character)) {
      result += character ?? "";
      index += 1;
      continue;
    }
    let cursor = character === "+" ? index + 1 : index;
    let digits = 0;
    let lastDigit = -1;
    while (cursor < value.length) {
      const current = value[cursor];
      if (isDigit(current)) {
        digits += 1;
        lastDigit = cursor;
        cursor += 1;
        continue;
      }
      if (
        (current === " " || current === "-") &&
        digits > 0 &&
        digits < 15 &&
        isDigit(value[cursor + 1])
      ) {
        cursor += 1;
        continue;
      }
      break;
    }
    if (digits >= 9 && digits <= 15 && lastDigit >= index) {
      result += "[telefono]";
      index = lastDigit + 1;
      continue;
    }
    result += character ?? "";
    index += 1;
  }
  return result;
}

function redactDocuments(value: string): string {
  let result = "";
  let index = 0;
  while (index < value.length) {
    if (!isDigit(value[index]) || isDigit(value[index - 1])) {
      result += value[index] ?? "";
      index += 1;
      continue;
    }
    let cursor = index;
    while (isDigit(value[cursor])) cursor += 1;
    const length = cursor - index;
    if (length === 8 && !isDigit(value[cursor])) {
      result += "[documento]";
      index = cursor;
      continue;
    }
    result += value.slice(index, cursor);
    index = cursor;
  }
  return result;
}

export function minimizeForModel(value: string): string {
  if (isUuid(value)) return value;
  if (value.startsWith("https://") || value.startsWith("http://")) return value.slice(0, 2000);
  return redactDocuments(redactPhones(redactEmails(value))).slice(0, 2000);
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
