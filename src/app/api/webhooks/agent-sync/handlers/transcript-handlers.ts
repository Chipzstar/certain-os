import { logger } from "~/lib/logger";
import type { WebhookPayload } from "../schemas";
import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { eq } from "drizzle-orm";

export async function handleTranscriptProcessed(data: WebhookPayload["data"]) {
  logger.info("Handling transcript processed event", {
    meetingId: data.meeting_id,
    botId: data.bot_id,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for transcript processed event");
    return;
  }

  await db
    .update(meeting)
    .set({
      recordingStatus: "completed",
      transcriptUrl: data.transcript_url,
      updatedAt: new Date(data.timestamp),
    })
    .where(eq(meeting.id, data.meeting_id));

  logger.info("Updated meeting transcript status to completed", {
    meetingId: data.meeting_id,
  });
}

export async function handleTranscriptFailed(data: WebhookPayload["data"]) {
  logger.error("Handling transcript failed event", {
    transcriptId: data.meeting_id,
    botId: data.bot_id,
  });
}