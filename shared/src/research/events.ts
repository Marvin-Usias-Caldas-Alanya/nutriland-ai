import { z } from "zod";

export const MEASUREMENT_EVENT_TYPES = [
  "inquiry_received",
  "ai_response_generated",
  "handoff_requested",
  "seller_assigned",
  "first_human_response",
  "conversation_resolved",
  "content_generated",
  "content_reviewed",
  "content_approved",
  "order_recorded",
  "order_cancelled",
  "sale_recorded",
  "payment_verified",
  "product_viewed",
  "cart_updated",
  "inventory_movement",
  "promotion_applied",
  "integration_error",
  "tool_failed",
  "copilot_suggestion_created",
  "copilot_suggestion_decided",
] as const;

export const DATA_ORIGINS = ["test", "demonstration", "observation"] as const;

export const measurementEventSchema = z
  .object({
    eventType: z.enum(MEASUREMENT_EVENT_TYPES),
    dataOrigin: z.enum(DATA_ORIGINS),
    occurredAt: z.iso.datetime(),
  })
  .strict();

export type MeasurementEventInput = z.infer<typeof measurementEventSchema>;
