import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { findMeetingByBotId, triggerTranscriptProcessing } from "../utils";
import type { TranscriptData, MeetingUpdateData } from "../schemas";



/**
 * Handle transcript events
 */
export async function handleTranscriptEvent(event: string, data: TranscriptData) {
  logger.info("Handling transcript event", {
    event,
    botId: data.bot_id,
    transcriptId: data.id,
  });

  const meetingRecord = await findMeetingByBotId(data.bot_id);

  if (!meetingRecord) {
    logger.warn("No meeting found for bot ID", { botId: data.bot_id });
    return;
  }

  const updateData: MeetingUpdateData = {
    updatedAt: new Date(),
  }

  switch (event) {
    case "transcript.processing":
      updateData.recordingStatus = "processing";
      break;

    case "transcript.done":
      updateData.recordingStatus = "completed";
      updateData.recordingUrl = data.video_url ?? data.audio_url ?? undefined;
      updateData.transcriptUrl = data.transcript_url;
      
      // Update database first
      await db
        .update(meeting)
        .set(updateData)
        .where(eq(meeting.id, meetingRecord.id));

      logger.info("Updated meeting transcript status", {
        meetingId: meetingRecord.id,
        event,
      });
      
      // Trigger Python backend to fetch transcript and generate AI insights
      await triggerTranscriptProcessing(meetingRecord.id, data.bot_id);
      return;

    case "transcript.failed":
      updateData.recordingStatus = "failed";
      updateData.recordingError = data.error_message ?? `Transcript failed: ${data.sub_code ?? "unknown"}`;
      break;

    case "transcript.deleted":
      logger.info("Transcript deleted", { meetingId: meetingRecord.id });
      // Don't update status - keep existing data
      return;
  }

  await db
    .update(meeting)
    .set(updateData)
    .where(eq(meeting.id, meetingRecord.id));

  logger.info("Updated meeting transcript status", {
    meetingId: meetingRecord.id,
    event,
  });
}


