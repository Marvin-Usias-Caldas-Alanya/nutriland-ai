import { decideBeforeModel } from "@nutriland/shared";

import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export type ConversationRow = {
  id: string;
  status: string;
  created_at: string;
  title: string;
};

export type MessageRow = {
  id: string;
  author_kind: string;
  visibility: string;
  body: string;
  created_at: string;
};

export type ProductCard = {
  name?: string;
  slug?: string;
  image_url?: string;
  effective_price?: number | string;
  regular_price?: number | string;
  availability_status?: string;
};

export type AssistantReply = {
  text: string;
  handoff: { category: string; reason: string } | null;
  providerCalls: number;
  blockedAutonomous: boolean;
  medical: boolean;
  model: string | null;
  products: ProductCard[];
  pendingAction: {
    pendingId: string;
    name: string;
    quantity: number;
    pricePen: number;
  } | null;
};

export function getConversationClient() {
  return getCommerceClient();
}

export function conversationTitle(body: string | undefined): string {
  const clean = (body ?? "").replace(/\s+/g, " ").trim();
  if (clean.length === 0) return "Conversación sin mensajes";
  return clean.length > 72 ? `${clean.slice(0, 69)}…` : clean;
}

export function assistantFailureMessage(error: unknown): string {
  const status = invokeStatus(error);
  if (status === 403) {
    return "Tu cuenta no está habilitada para el asistente en esta intervención. Puedes solicitar atención humana.";
  }
  if (status === 429) {
    return "Espera un momento antes de enviar otro mensaje.";
  }
  return "El asistente no está disponible. Puedes solicitar atención humana.";
}

export async function listOwnConversations(): Promise<ConversationRow[]> {
  const client = requiredClient();
  const { data, error } = await client
    .from("conversations")
    .select("id, status, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  const conversations = (data ?? []) as Array<Omit<ConversationRow, "title">>;
  const { data: previews, error: previewError } = await client
    .from("messages")
    .select("conversation_id, author_kind, body, created_at")
    .order("created_at", { ascending: true })
    .limit(200);
  if (previewError) throw previewError;
  const firstCustomerMessage = new Map<string, string>();
  for (const message of (previews ?? []) as Array<{
    conversation_id?: string;
    author_kind?: string;
    body?: string;
  }>) {
    if (message.author_kind !== "customer" || !message.conversation_id) continue;
    if (!firstCustomerMessage.has(message.conversation_id)) {
      firstCustomerMessage.set(message.conversation_id, message.body ?? "");
    }
  }
  return conversations.map((conversation) => ({
    ...conversation,
    title: conversationTitle(firstCustomerMessage.get(conversation.id)),
  }));
}

export async function openConversation(): Promise<string> {
  return callCommerce<string>(requiredClient(), "open_conversation");
}

export async function listMessages(conversationId: string): Promise<MessageRow[]> {
  const client = requiredClient();
  const { data, error } = await client
    .from("messages")
    .select("id, author_kind, visibility, body, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function recordCustomerMessage(conversationId: string, body: string): Promise<void> {
  await callCommerce(requiredClient(), "post_customer_message", {
    p_conversation_id: conversationId,
    p_body: body,
  });
}

export async function sendCustomerMessage(
  conversationId: string,
  body: string,
): Promise<AssistantReply> {
  const client = requiredClient();
  await recordCustomerMessage(conversationId, body);
  const decision = decideBeforeModel(body);
  if (decision?.kind === "handoff") {
    await callCommerce(client, "request_handoff", {
      p_conversation_id: conversationId,
      p_category: decision.category,
      p_reason: decision.reason,
    });
    return {
      text: "Tu solicitud quedó en la cola. No hay un tiempo de espera confirmado.",
      handoff: decision,
      providerCalls: 0,
      blockedAutonomous: false,
      medical: false,
      model: null,
      products: [],
      pendingAction: null,
    };
  }
  const { data, error } = await client.functions.invoke("assistant", {
    body: { conversationId, assistant: "commercial", message: body },
  });
  if (error) {
    const { data: conversation } = await client
      .from("conversations")
      .select("status")
      .eq("id", conversationId)
      .maybeSingle();
    if (conversation?.status === "HUMAN_ACTIVE" || conversation?.status === "ASSIGNED") {
      return {
        text: "",
        handoff: null,
        providerCalls: 0,
        blockedAutonomous: true,
        medical: false,
        model: null,
        products: [],
        pendingAction: null,
      };
    }
    throw new Error(assistantFailureMessage(error));
  }
  return data as AssistantReply;
}

export async function confirmPending(operationId: string): Promise<void> {
  await callCommerce(requiredClient(), "confirm_pending_operation", {
    p_operation_id: operationId,
  });
}

export async function cancelPending(operationId: string): Promise<void> {
  await callCommerce(requiredClient(), "cancel_pending_operation", {
    p_operation_id: operationId,
  });
}

export async function requestHuman(conversationId: string): Promise<void> {
  await callCommerce(requiredClient(), "request_handoff", {
    p_conversation_id: conversationId,
    p_category: "requested",
    p_reason: "El cliente solicitó atención de una persona.",
  });
}

export async function listQueue(): Promise<
  Array<{
    conversationId: string;
    status: string;
    category: string;
    reason: string;
    requestedAt: string;
  }>
> {
  return callCommerce(requiredClient(), "list_attention_queue");
}

export async function claimConversation(conversationId: string): Promise<void> {
  await callCommerce(requiredClient(), "claim_conversation", { p_conversation_id: conversationId });
}

export async function sendStaffMessage(conversationId: string, body: string): Promise<void> {
  await callCommerce(requiredClient(), "post_staff_message", {
    p_conversation_id: conversationId,
    p_body: body,
  });
}

export async function resolveConversation(conversationId: string): Promise<void> {
  await callCommerce(requiredClient(), "resolve_conversation", {
    p_conversation_id: conversationId,
  });
}

export async function resumeAi(conversationId: string): Promise<void> {
  await callCommerce(requiredClient(), "resume_ai", { p_conversation_id: conversationId });
}

export async function askCopilot(conversationId: string, message: string): Promise<string> {
  const client = requiredClient();
  const { data, error } = await client.functions.invoke("assistant", {
    body: { conversationId, assistant: "seller_copilot", message },
  });
  if (error || !data?.text) return "";
  const { error: insertError } = await client.from("copilot_suggestions").insert({
    conversation_id: conversationId,
    suggestion: String(data.text),
  });
  if (insertError) throw insertError;
  return String(data.text);
}

export async function decideSuggestion(
  id: string,
  decision: "accepted" | "rejected" | "edited",
  suggestion?: string,
): Promise<void> {
  const client = requiredClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  const { error } = await client
    .from("copilot_suggestions")
    .update({
      decision,
      suggestion,
      decided_by: userData.user?.id,
      decided_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

function invokeStatus(error: unknown): number | null {
  if (!error || typeof error !== "object" || !("context" in error)) return null;
  const context = (error as { context?: unknown }).context;
  if (typeof Response !== "undefined" && context instanceof Response) return context.status;
  if (context && typeof context === "object" && "status" in context) {
    const status = (context as { status?: unknown }).status;
    return typeof status === "number" ? status : null;
  }
  return null;
}

function requiredClient() {
  const client = getConversationClient();
  if (!client) throw new Error("supabase_not_configured");
  return client;
}
