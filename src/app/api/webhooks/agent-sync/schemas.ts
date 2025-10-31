import { z } from "zod";

/**
 * Webhook event types schema
 */
export const WebhookEventSchema = z.enum([
  "email_sync_complete",
  "calendar_sync_complete",
  "call_sync_complete",
  "agent_error",
  "recording_started",
  "recording_processing",
  "recording_insights_ready",
  "recording_failed",
]);

/**
 * Base webhook payload schema
 */
export const WebhookPayloadSchema = z.object({
  event: WebhookEventSchema,
  data: z.object({
    bdr_id: z.string().uuid().optional(),
    team_id: z.string().uuid().optional(),
    company_id: z.string().uuid().optional(),
    agent_run_id: z.string().uuid().optional(),
    meeting_id: z.string().uuid().optional(),
    bot_id: z.string().uuid().optional(),
    processed: z.number().optional(),
    failed: z.number().optional(),
    error_message: z.string().optional(),
    timestamp: z.string().datetime(),
    metadata: z.record(z.unknown()).optional(),
  }),
});

export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;


