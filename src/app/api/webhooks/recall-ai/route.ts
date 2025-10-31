import { type NextRequest, NextResponse } from "next/server";
import { logger } from "~/lib/logger";
import {
  WebhookPayloadSchema,
  BotEventSchema,
  TranscriptEventSchema,
  type WebhookPayload,
  type BotData,
  type TranscriptData,
} from "./schemas";
import { verifyRecallSignature } from "./utils";
import { handleBotEvent, handleTranscriptEvent } from "./handlers";

/**
 * Webhook endpoint for Recall.ai to push bot and transcript status updates.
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
 */

/**
 * POST handler for Recall.ai webhook events
 */
export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get("Recall-Signature");

    logger.info("Recall.ai webhook request received", {
      hasSignature: !!signature,
      bodyLength: body.length,
      userAgent: request.headers.get("user-agent"),
    });

    // Verify webhook signature
    if (!verifyRecallSignature(body, signature)) {
      logger.error("Recall.ai webhook signature verification failed", {
        signature,
      });
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Parse and validate webhook payload
    let payload: WebhookPayload;
    try {
      const jsonPayload = JSON.parse(body) as WebhookPayload;
      logger.debug("Parsed Recall.ai webhook payload", {
        event: jsonPayload.event,
      });
      payload = WebhookPayloadSchema.parse(jsonPayload);
    } catch (error) {
      logger.error("Invalid Recall.ai webhook payload", { error, body });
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
    });

    // Route to appropriate handler based on event type
    if (BotEventSchema.safeParse(payload.event).success) {
      await handleBotEvent(payload.event, payload.data as BotData);
    } else if (TranscriptEventSchema.safeParse(payload.event).success) {
      await handleTranscriptEvent(payload.event, payload.data as TranscriptData);
    } else {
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
