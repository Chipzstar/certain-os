import { createHmac, timingSafeEqual } from "crypto";
import { env } from "~/env";
import { logger } from "~/lib/logger";
import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import type { MeetingUpdateData } from "./schemas";

/**
 * Verify Recall.ai webhook signature using HMAC SHA-256
 * 
 * Recall.ai signature format: t=<timestamp>,v1=<signature>
 * Signature computed as: HMAC-SHA256(timestamp + '.' + payload, secret)
 */
export function verifyRecallSignature(
  payload: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) {
    logger.warn("No Recall-Signature header provided");
    return false;
  }

  try {
    // Parse signature header: t=<timestamp>,v1=<signature>
    const parts = signatureHeader.split(",");
    let timestamp = "";
    let signature = "";

    for (const part of parts) {
      const [key, value] = part.split("=");
      if (key === "t") timestamp = value ?? "";
      if (key === "v1") signature = value ?? "";
    }

    if (!timestamp || !signature) {
      logger.error("Invalid signature header format", { signatureHeader });
      return false;
    }

    // Check timestamp is within 5 minutes
    const timestampMs = parseInt(timestamp) * 1000;
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000;

    if (Math.abs(now - timestampMs) > fiveMinutes) {
      logger.error("Webhook timestamp too old", { timestamp, now });
      return false;
    }

    // Create signed payload: timestamp.payload
    const signedPayload = `${timestamp}.${payload}`;

    // Compute expected signature
    const hmac = createHmac("sha256", env.RECALL_AI_WEBHOOK_SECRET);
    hmac.update(signedPayload);
    const expectedSignature = hmac.digest("hex");

    // Use timing-safe comparison
    const signatureBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (signatureBuffer.length !== expectedBuffer.length) {
      logger.error("Signature length mismatch");
      return false;
    }

    return timingSafeEqual(signatureBuffer, expectedBuffer);
  } catch (error) {
    logger.error("Webhook signature verification failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return false;
  }
}

/**
 * Find meeting by bot ID
 */
export async function findMeetingByBotId(botId: string) {
  const meetings = await db
    .select()
    .from(meeting)
    .where(eq(meeting.recallBotId, botId))
    .limit(1);

  return meetings[0] ?? null;
}

/**
 * Map bot event to recording status
 */
export function mapBotEventToStatus(event: string) {
  const statusMap: Record<string, MeetingUpdateData["recordingStatus"]> = {
    "bot.joining_call": "joining",
    "bot.in_waiting_room": "joining",
    "bot.in_call_not_recording": "scheduled",
    "bot.recording_permission_allowed": "recording",
    "bot.recording_permission_denied": "failed",
    "bot.in_call_recording": "recording",
    "bot.call_ended": "processing",
    "bot.done": "completed",
    "bot.fatal": "failed",
  };
  return statusMap[event] ?? "idle";
}

/**
 * Trigger Python backend to generate transcript and process it
 */
export async function triggerRecordingProcessing(meetingId: string, botId: string) {
  try {
    const pythonBackendUrl = env.PYTHON_BACKEND_URL;
    const apiKey = env.PYTHON_BACKEND_API_KEY;

    if (!pythonBackendUrl) {
      logger.warn("Python backend URL not configured");
      return;
    }

    const response = await fetch(`${pythonBackendUrl}/api/recording/process`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        meeting_id: meetingId,
        bot_id: botId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Python backend returned ${response.status}`);
    }

    logger.info("Triggered transcript processing", { meetingId, botId });
  } catch (error) {
    logger.error("Failed to trigger transcript processing", {
      error: error instanceof Error ? error.message : "Unknown error",
      meetingId,
      botId,
    });
  }
}

/**
 * Fetch the asynchronous transcript from the recording and update the meeting record
 */
export async function fetchAsynchronousTranscript(
  botId: string,
  transcriptId: string
) {
  try {
    const pythonBackendUrl = env.PYTHON_BACKEND_URL;
    const apiKey = env.PYTHON_BACKEND_API_KEY;

    if (!pythonBackendUrl) {
      logger.warn("Python backend URL not configured");
      return;
    }

    const response = await fetch(`${pythonBackendUrl}/api/transcript/fetch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        bot_id: botId,
        transcript_id: transcriptId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Python backend returned ${response.status}`);
    }

    logger.info("Asynchronous transcript fetched", { botId, transcriptId });
    // return await response.json() as unknown as TranscriptResponse;
  } catch (error) {
    logger.error("Failed to fetch asynchronous transcript", {
      error: error instanceof Error ? error.message : "Unknown error",
      botId,
      transcriptId,
    });
  }
}



