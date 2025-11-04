import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { findMeetingByBotId, triggerRecordingProcessing } from "../utils";
import type { RecordingData, MeetingUpdateData } from "../schemas";


/**
 * Handle recording lifecycle events
 * 
 * Webhook structure from Recall.ai:
 * {
 *   event: "recording.done",
 *   data: {
 *     data: { code: string, sub_code: string | null, updated_at: string },
 *     recording: { id: string, metadata: object },
 *     bot: { id: string, metadata: object }
 *   }
 * }
 */
export async function handleRecordingEvent(event: string, data: RecordingData) {
  logger.debug("Handling recording event", JSON.stringify(data, null, 2));
  const botId = data.bot.id;
  const recordingId = data.recording?.id;
  
  logger.info("Handling recording event", {
    event,
    botId,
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
    case "recording.processing":
      updateData.recordingStatus = "processing";
      break;

    case "recording.done":
      updateData.recordingStatus = "completed";
      updateData.status = "completed";
      updateData.hasRecording = true;
      updateData.recordingCompletedAt = new Date();
      
      // Update database first
      await db
        .update(meeting)
        .set(updateData)
        .where(eq(meeting.id, meetingRecord.id));

      logger.info("Updated meeting recording status to completed", {
        meetingId: meetingRecord.id,
        recordingId,
      });
      
      // Trigger Python backend to fetch recording and generate AI insights
      await triggerRecordingProcessing(meetingRecord.id, botId);
      return;

    case "recording.failed": {
      updateData.recordingStatus = "failed";
      const errorMessage = data.data.sub_code 
        ? `Recording failed: ${data.data.sub_code}`
        : "Recording failed: unknown";
      updateData.recordingError = errorMessage;
      break;
    }

    case "recording.deleted":
      logger.info("Recording deleted", { meetingId: meetingRecord.id, recordingId });
      // Don't update status - keep existing data
      return;
  }

  await db
    .update(meeting)
    .set(updateData)
    .where(eq(meeting.id, meetingRecord.id));

  logger.info("Updated meeting recording status", {
    meetingId: meetingRecord.id,
    event,
  });
}


