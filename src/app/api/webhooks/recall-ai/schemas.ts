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
 * Recording event schemas
 */
export const RecordingEventSchema = z.enum([
  "recording.processing",
  "recording.done",
  "recording.failed",
  "recording.deleted",
]);

/**
 * Calendar event schemas (Calendar V2)
 */
export const CalendarEventSchema = z.enum([
  "calendar.sync_events",
  "calendar.deleted",
  "calendar.update",
]);

/**
 * Combined event schema
 */
export const WebhookEventSchema = z.union([
  BotEventSchema,
  TranscriptEventSchema,
  RecordingEventSchema,
  CalendarEventSchema,
]);

/**
 * Status change data schema (nested "data" field)
 */
const StatusChangeDataSchema = z.object({
  code: z.string(),
  sub_code: z.string().nullable(),
  updated_at: z.string(),
});

/**
 * Bot metadata schema
 */
const BotMetadataSchema = z.object({
  id: z.string(),
  metadata: z.record(z.unknown()).optional(),
});

/**
 * Transcript metadata schema
 */
const TranscriptMetadataSchema = z.object({
  id: z.string(),
  metadata: z.record(z.unknown()).optional(),
});

/**
 * Recording metadata schema
 */
const RecordingMetadataSchema = z.object({
  id: z.string(),
  metadata: z.record(z.unknown()).optional(),
});

/**
 * Bot webhook data schema
 * Based on: https://docs.recall.ai/docs/bot-status-change-events
 */
export const BotDataSchema = z.object({
  data: StatusChangeDataSchema,
  bot: BotMetadataSchema,
});

/**
 * Transcript webhook data schema
 * Based on: https://docs.recall.ai/docs/recording-webhooks
 */
export const TranscriptDataSchema = z.object({
  data: StatusChangeDataSchema,
  transcript: TranscriptMetadataSchema,
  recording: RecordingMetadataSchema,
  bot: BotMetadataSchema,
});

/**
 * Recording webhook data schema
 * Based on: https://docs.recall.ai/docs/recording-webhooks
 */
export const RecordingDataSchema = z.object({
  data: StatusChangeDataSchema,
  recording: RecordingMetadataSchema,
  bot: BotMetadataSchema,
});

/**
 * Calendar webhook data schema (Calendar V2)
 * Based on: https://docs.recall.ai/docs/scheduling-guide
 */
export const CalendarDataSchema = z.object({
  calendar_id: z.string(), // Calendar ID
  platform: z.string().optional(), // 'google_calendar' or 'microsoft_outlook'
  last_updated_ts: z.string().optional(), // ISO timestamp for incremental sync
  status: z.string().optional(), // Calendar status
});

/**
 * Webhook payload schema
 */
export const WebhookPayloadSchema = z.object({
  event: WebhookEventSchema,
  data: z.union([
    BotDataSchema, 
    TranscriptDataSchema, 
    RecordingDataSchema,
    CalendarDataSchema,
  ]),
});

export type MeetingUpdateData = Partial<typeof meeting.$inferInsert>;
export type BotEvent = z.infer<typeof BotEventSchema>;
export type TranscriptEvent = z.infer<typeof TranscriptEventSchema>;
export type RecordingEvent = z.infer<typeof RecordingEventSchema>;
export type CalendarEvent = z.infer<typeof CalendarEventSchema>;
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;
export type BotData = z.infer<typeof BotDataSchema>;
export type TranscriptData = z.infer<typeof TranscriptDataSchema>;
export type RecordingData = z.infer<typeof RecordingDataSchema>;
export type CalendarData = z.infer<typeof CalendarDataSchema>;
export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;


