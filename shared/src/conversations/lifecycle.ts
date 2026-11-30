export const CONVERSATION_STATUSES = [
  "AI_ACTIVE",
  "HANDOFF_REQUESTED",
  "QUEUED",
  "ASSIGNED",
  "HUMAN_ACTIVE",
  "RESOLVED",
  "AI_RESUMED",
  "CLOSED",
] as const;

export type ConversationStatus = (typeof CONVERSATION_STATUSES)[number];

export const HANDOFF_CATEGORIES = ["mandatory", "adaptive", "requested"] as const;

export type HandoffCategory = (typeof HANDOFF_CATEGORIES)[number];

/** Debe coincidir con private.conversation_transition_allowed. */
export const CONVERSATION_TRANSITIONS: Record<ConversationStatus, readonly ConversationStatus[]> = {
  AI_ACTIVE: ["HANDOFF_REQUESTED", "CLOSED"],
  HANDOFF_REQUESTED: ["QUEUED", "AI_ACTIVE", "CLOSED"],
  QUEUED: ["ASSIGNED", "CLOSED"],
  ASSIGNED: ["HUMAN_ACTIVE", "QUEUED", "CLOSED"],
  HUMAN_ACTIVE: ["RESOLVED", "AI_RESUMED"],
  RESOLVED: ["CLOSED", "AI_RESUMED"],
  AI_RESUMED: ["AI_ACTIVE", "HANDOFF_REQUESTED", "CLOSED"],
  CLOSED: [],
};

export function canTransitionConversation(
  from: ConversationStatus,
  to: ConversationStatus,
): boolean {
  return from === to || CONVERSATION_TRANSITIONS[from].includes(to);
}
