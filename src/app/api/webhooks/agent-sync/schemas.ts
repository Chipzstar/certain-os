import { z } from "zod";

/**
 * Webhook event types schema
 */
export const WebhookEventSchema = z.enum([
  "email_sync_complete",
  "calendar_sync_complete",
  "calendar_v2_sync_complete", // Calendar V2 webhook-driven sync
  "call_sync_complete",
  "agent_error",
  "recording_started",
  "recording_processed",
  "recording_insights_ready",
  "recording_failed",
  "transcript_processed",
  "transcript_failed",
  "insights_generated",
  "salesforce_note_created",
  "salesforce_note_failed",
  "show_up_probability_updated", // Show-up probability recalculation
]);

/**
 * Base webhook payload schema
 */
export const WebhookPayloadSchema = z.object({
  event: WebhookEventSchema,
  data: z.object({
    bdr_id: z.string().optional().nullable(),
    team_id: z.string().optional(),
    company_id: z.string().uuid().optional(),
    agent_run_id: z.string().uuid().optional(),
    meeting_id: z.string().uuid().optional(),
    bot_id: z.string().uuid().optional(),
    calendar_id: z.string().optional(), // Recall.ai calendar ID for Calendar V2 events
    events_processed: z.number().optional(), // Calendar V2 events processed count
    bots_scheduled: z.number().optional(), // Calendar V2 bots scheduled count
    bots_removed: z.number().optional(), // Calendar V2 bots removed count
    processed: z.number().optional(),
    failed: z.number().optional(),
    meetings_synced: z.number().optional(), // Calendar V2 meetings synced count
    error_message: z.string().optional(),
    recording_url: z.string().optional().nullable(),
    transcript_url: z.string().optional().nullable(),
    timestamp: z.string().datetime(),
    metadata: z.record(z.unknown()).optional(),
    // Salesforce note fields
    touchpoint_type: z.enum(["meeting", "call", "email"]).optional(),
    touchpoint_id: z.string().uuid().optional(),
    notes_created: z.number().optional(),
    notes_failed: z.number().optional(),
    // Show-up probability fields
    prospect_id: z.string().uuid().optional(),
    old_probability: z.number().optional(),
    new_probability: z.number().optional(),
    probability_change: z.number().optional(),
    drivers: z.record(z.unknown()).optional(), // Full drivers breakdown JSON
    trigger_reason: z.string().optional(), // Why recalculation was triggered
  }),
});

export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;


