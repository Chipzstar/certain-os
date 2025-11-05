import { type NextRequest, NextResponse } from "next/server";
import { Webhook } from 'svix';
import { env } from "~/env";
import { logger } from "~/lib/logger";
import {
  handleBotEvent,
  handleTranscriptEvent,
  handleRecordingEvent,
  handleCalendarEvent,
} from "./handlers";
import {
  type BotData,
  BotEventSchema,
  type CalendarData,
  CalendarEventSchema,
  type RecordingData,
  RecordingEventSchema,
  type TranscriptData,
  TranscriptEventSchema,
  type WebhookPayload,
  WebhookPayloadSchema,
} from "./schemas";

/**
 * Webhook endpoint for Recall.ai to push bot, transcript, recording, and calendar updates.
 * 
 * POST /api/webhooks/recall-ai
 * 
 * Authentication: HMAC SHA-256 signature verification
 * Header: Recall-Signature (format: t=<timestamp>,v1=<signature>)
 * 
 * Bot Events:
 * - bot.joining_call: Bot acknowledged request to join
 * - bot.in_waiting_room: Bot in meeting waiting room
 * - bot.in_call_not_recording: Bot joined but not recording yet
 * - bot.recording_permission_allowed: Recording permission granted
 * - bot.recording_permission_denied: Recording permission denied
 * - bot.in_call_recording: Bot is actively recording
 * - bot.call_ended: Call ended, real-time transcription complete
 * - bot.done: Bot shut down, video uploaded
 * - bot.fatal: Bot error prevented joining
 * 
 * Transcript Events:
 * - transcript.processing: Transcript capture started
 * - transcript.done: Transcript completed and available
 * - transcript.failed: Transcript failed
 * - transcript.deleted: Transcript deleted from Recall systems
 * 
 * Recording Events:
 * - recording.processing: Recording capture started
 * - recording.done: Recording completed and available
 * - recording.failed: Recording failed
 * - recording.deleted: Recording deleted from Recall systems
 * 
 * Calendar Events (Calendar V2):
 * - calendar.sync_events: Calendar events updated (forwarded to Python backend)
 * - calendar.deleted: Calendar disconnected (forwarded to Python backend)
 */

/**
 * POST handler for Recall.ai webhook events
 */
export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text();
    const headers = Object.fromEntries(request.headers.entries());
    const secret = env.RECALL_AI_WEBHOOK_SECRET;

    const wh = new Webhook(secret);

    // Verify webhook signature
    let verifiedPayload: unknown;
    try {
      verifiedPayload = wh.verify(body, headers);
    } catch (error) {
      logger.error("Recall.ai webhook signature verification failed", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Parse and validate webhook payload
    let payload: WebhookPayload;
    try {
      logger.debug("Parsed Recall.ai webhook payload", {
        event: (verifiedPayload as WebhookPayload).event,
        data: (verifiedPayload as WebhookPayload).data,
      });
      payload = WebhookPayloadSchema.parse(verifiedPayload);
    } catch (error) {
      logger.error("Invalid Recall.ai webhook payload", { error });
      logger.debug("Invalid Recall.ai webhook payload", JSON.stringify(verifiedPayload, null, 2));
      return NextResponse.json(
        {
          error: "Invalid payload",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 400 }
      );
    }

    logger.info("Processing Recall.ai webhook event", {
      event: payload.event,
      data: payload.data,
    });

    // Route to appropriate handler based on event type
    const eventType = payload.event.split(".")[0];

    switch (eventType) {
      case "bot": {
        const botValidation = BotEventSchema.safeParse(payload.event);
        if (!botValidation.success) {
          logger.error("Invalid bot event", { error: botValidation.error });
          return NextResponse.json({ error: "Invalid bot event" }, { status: 400 });
        }
        await handleBotEvent(botValidation.data, payload.data as BotData);
        break;
      }

      case "transcript": {
        const transcriptValidation = TranscriptEventSchema.safeParse(payload.event);
        if (!transcriptValidation.success) {
          logger.error("Invalid transcript event", { error: transcriptValidation.error });
          return NextResponse.json({ error: "Invalid transcript event" }, { status: 400 });
        }
        await handleTranscriptEvent(transcriptValidation.data, payload.data as TranscriptData);
        break;
      }

      case "recording": {
        const recordingValidation = RecordingEventSchema.safeParse(payload.event);
        if (!recordingValidation.success) {
          logger.error("Invalid recording event", { error: recordingValidation.error });
          return NextResponse.json({ error: "Invalid recording event" }, { status: 400 });
        }
        await handleRecordingEvent(recordingValidation.data, payload.data as RecordingData);
        break;
      }

      case "calendar": {
        const calendarValidation = CalendarEventSchema.safeParse(payload.event);
        if (!calendarValidation.success) {
          logger.error("Invalid calendar event", { error: calendarValidation.error });
          return NextResponse.json({ error: "Invalid calendar event" }, { status: 400 });
        }
        await handleCalendarEvent(calendarValidation.data, payload.data as CalendarData);
        break;
      }

      default:
        logger.warn("Unknown Recall.ai webhook event type", { event: payload.event });
        return NextResponse.json(
          { error: "Unknown event type" },
          { status: 400 }
        );
    }

    logger.info("Recall.ai webhook processed successfully", {
      event: payload.event,
    });

    return NextResponse.json({
      success: true,
      message: "Webhook processed successfully",
      event: payload.event,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("Recall.ai webhook processing failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
