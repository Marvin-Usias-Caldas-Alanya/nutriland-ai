export const AI_TOOL_NAMES = [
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
  "commercial_snapshot",
  "summarize_conversation",
  "generate_social_content",
] as const;

export type AiToolName = (typeof AI_TOOL_NAMES)[number];

export const AI_ASSISTANT_CODES = [
  "commercial",
  "marketing",
  "seller_copilot",
  "administrative",
] as const;

export type AiAssistantCode = (typeof AI_ASSISTANT_CODES)[number];

const WRITE_TOOLS = new Set<AiToolName>([
  "add_to_cart",
  "request_human_handoff",
  "request_stock_confirmation",
  "generate_social_content",
]);

export function toolChangesState(tool: AiToolName): boolean {
  return WRITE_TOOLS.has(tool);
}
