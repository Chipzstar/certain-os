import { z } from "zod";
import type { meeting } from "~/server/db/schema";

/**
 * Bot event schemas
 */
export const BotEventSchema = z.enum([
  "bot.joining_call",
  "bot.in_waiting_room",
  "bot.in_call_not_recording",
  "bot.recording_permission_allowed",
  "bot.recording_permission_denied",
  "bot.in_call_recording",
  "bot.call_ended",
  "bot.done",
  "bot.fatal",
]);

/**
 * Transcript event schemas
 */
export const TranscriptEventSchema = z.enum([
  "transcript.processing",
  "transcript.done",
  "transcript.failed",
  "transcript.deleted",
]);

/**
 * Combined event schema
 */
export const WebhookEventSchema = z.union([BotEventSchema, TranscriptEventSchema]);

/**
 * Bot status data schema
 */
export const BotDataSchema = z.object({
  id: z.string().uuid(),
  status_changes: z.array(z.object({
    code: z.string(),
    message: z.string().optional(),
    created_at: z.string().datetime(),
    sub_code: z.string().optional(),
  })).optional(),
  meeting_url: z.string().url().optional(),
  bot_name: z.string().optional(),
  created_at: z.string().datetime().optional(),
  media_retention_end: z.string().datetime().optional(),
});

/**
 * Transcript data schema
 */
export const TranscriptDataSchema = z.object({
  id: z.string().uuid(),
  bot_id: z.string().uuid(),
  status: z.string(),
  transcript_url: z.string().url().optional(),
  video_url: z.string().url().optional(),
  audio_url: z.string().url().optional(),
  created_at: z.string().datetime().optional(),
  completed_at: z.string().datetime().optional(),
  error_message: z.string().optional(),
  sub_code: z.string().optional(),
});

/**
 * Webhook payload schema
 */
export const WebhookPayloadSchema = z.object({
  event: WebhookEventSchema,
  data: z.union([BotDataSchema, TranscriptDataSchema]),
});

export type MeetingUpdateData = Partial<typeof meeting.$inferInsert>;
export type BotEvent = z.infer<typeof BotEventSchema>;
export type TranscriptEvent = z.infer<typeof TranscriptEventSchema>;
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;
export type BotData = z.infer<typeof BotDataSchema>;
export type TranscriptData = z.infer<typeof TranscriptDataSchema>;
export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;


