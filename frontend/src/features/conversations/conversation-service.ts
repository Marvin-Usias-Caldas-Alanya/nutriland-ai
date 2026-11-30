import { decideBeforeModel } from "@nutriland/shared";

import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export type ConversationRow = {
  id: string;
  status: string;
  created_at: string;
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

export async function listOwnConversations(): Promise<ConversationRow[]> {
  const client = requiredClient();
  const { data, error } = await client
    .from("conversations")
    .select("id, status, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return data ?? [];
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

export async function sendCustomerMessage(
  conversationId: string,
  body: string,
): Promise<AssistantReply> {
  const client = requiredClient();
  await callCommerce(client, "post_customer_message", {
    p_conversation_id: conversationId,
    p_body: body,
  });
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
    return {
      text: "El asistente no está disponible. Puedes solicitar atención humana.",
      handoff: null,
      providerCalls: 0,
      blockedAutonomous: false,
      medical: false,
      model: null,
      products: [],
      pendingAction: null,
    };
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

function requiredClient() {
  const client = getConversationClient();
  if (!client) throw new Error("supabase_not_configured");
  return client;
}
