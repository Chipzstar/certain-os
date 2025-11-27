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
  "crm_action_created",
  "slack_message_sent",
  "meeting_feedback_created",
  "meeting_analysis_updated",
  "engagement_score_updated",
  "show_up_probability_updated",
  "account_synced",
  "prospect_synced",
  "call_insight_created",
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
    // CRM action fields
    action_type: z.enum(["salesforce_note", "crm_action", "slack_message", "meeting_feedback"]).optional(),
    action_id: z.string().uuid().optional(),
    entity_type: z.enum(["meeting", "call", "email", "account", "prospect"]).optional(),
    entity_id: z.string().uuid().optional(),
    //Engagement score fields
    previous_score: z.number().optional(),
    new_score: z.number().optional(),
    factors: z.array(z.string()).optional(),
    //Show up probability fields
    previous_probability: z.number().optional(),
    probability: z.number().optional(),
    // Additional action fields
    tasks_created: z.number().optional(),
    stage_updates: z.number().optional(),
    actions: z.array(z.string()).optional(),
    // Meeting feedback fields
    action_items_count: z.number().optional(),
    summary: z.string().optional(),
    prospect_qualification: z.string().optional(),
    qualification_score: z.number().optional(),
    sentiment: z.string().optional(),
    key_topics: z.array(z.string()).optional(),
    next_steps: z.string().optional(),
    pain_points: z.array(z.string()).optional(),
    meeting_url: z.string().optional(),
    // Call insight fields
    call_id: z.string().uuid().optional(),
    insight_type: z.string().optional(),
    quality_score: z.number().optional(),
    severity: z.enum(["info", "warning", "critical"]).optional(),
    priority: z.enum(["low", "medium", "high", "best-practice"]).optional(),
    confidence: z.number().optional(),
    recommendations: z.array(z.string()).optional(),
  }),
});

export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;


