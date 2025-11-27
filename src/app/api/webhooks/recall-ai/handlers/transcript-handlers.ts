import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { fetchAsynchronousTranscript, findMeetingByBotId } from "../utils";
import type { TranscriptData, MeetingUpdateData } from "../schemas";



/**
 * Handle transcript events
 * 
 * Webhook structure from Recall.ai:
 * {
 *   event: "transcript.processing",
 *   data: {
 *     data: { code: string, sub_code: string | null, updated_at: string },
 *     transcript: { id: string, metadata: object },
 *     recording: { id: string, metadata: object },
 *     bot: { id: string, metadata: object }
 *   }
 * }
 */
export async function handleTranscriptEvent(event: string, data: TranscriptData) {
  logger.debug("Handling transcript event", JSON.stringify(data, null, 2));
  const botId = data.bot.id;
  const transcriptId = data.transcript.id;
  const recordingId = data.recording.id;

  logger.info("Handling transcript event", {
    event,
    botId,
    transcriptId,
    recordingId,
    code: data.data.code,
    subCode: data.data.sub_code,
  });

  const meetingRecord = await findMeetingByBotId(botId);

  if (!meetingRecord) {
    logger.warn("No meeting found for bot ID", { botId });
    return;
  }

  const updateData: MeetingUpdateData = {
    updatedAt: new Date(),
  };

  switch (event) {
    case "transcript.processing":
      updateData.recordingStatus = "processing";
      break;

    case "transcript.done":
      updateData.recordingStatus = "completed";
      updateData.status = "completed";
      // Store transcript and recording IDs in metadata if available
      // Note: URLs would need to be fetched via Recall.ai API using these IDs

      // Update database first
      await db
        .update(meeting)
        .set(updateData)
        .where(eq(meeting.id, meetingRecord.id));

      logger.info("Updated meeting transcript status", {
        meetingId: meetingRecord.id,
        event,
        transcriptId,
        recordingId,
      });

      // Trigger Python backend to fetch transcript and generate AI insights
      await fetchAsynchronousTranscript(botId, transcriptId);
      return;

    case "transcript.failed":
      updateData.recordingStatus = "failed";
      {
        const errorMessage = data.data.sub_code
          ? `Transcript failed: ${data.data.sub_code}`
          : "Transcript failed: unknown";
        updateData.recordingError = errorMessage;
      }
      break;

    case "transcript.deleted":
      logger.info("Transcript deleted", { meetingId: meetingRecord.id, transcriptId });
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
