import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { findMeetingByBotId, triggerRecordingProcessing } from "../utils";
import type { RecordingData, MeetingUpdateData } from "../schemas";
import { safeTimestamp } from "~/lib/utils";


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

  let meetingRecord;
  try {
    meetingRecord = await findMeetingByBotId(botId);
  } catch (error) {
    logger.error("Failed to find meeting by bot ID", {
      error,
      botId,
      event,
    });
    return;
  }

  if (!meetingRecord) {
    logger.warn("No meeting found for bot ID", { botId, event });
    return;
  }

  const meetingId = meetingRecord.id;
  const updateData: MeetingUpdateData = {
    updatedAt: safeTimestamp(data.data.updated_at),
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
      try {
        await db
          .update(meeting)
          .set(updateData)
          .where(eq(meeting.id, meetingId));

        logger.info("Updated meeting recording status to completed", {
          meetingId,
          recordingId,
          botId,
        });
      } catch (error) {
        logger.error("Failed to update meeting recording status to completed", {
          error,
          meetingId,
          botId,
          recordingId,
          event,
        });
        
        // Try to mark as failed
        try {
          await db
            .update(meeting)
            .set({
              recordingStatus: "failed",
              recordingError: "Database update failed during recording completion",
              updatedAt: new Date(),
            })
            .where(eq(meeting.id, meetingId));
        } catch (fallbackError) {
          logger.error("Failed to mark recording as failed after DB error", {
            error: fallbackError,
            meetingId,
            botId,
          });
        }
        return;
      }

      // Trigger Python backend to fetch recording and generate AI insights
      try {
        await triggerRecordingProcessing(meetingId, botId);
      } catch (error) {
        logger.error("Failed to trigger recording processing", {
          error,
          meetingId,
          botId,
          recordingId,
        });
        // Don't return - recording is already marked complete in DB
      }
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
      logger.info("Recording deleted", { meetingId, recordingId, botId });
      // Don't update status - keep existing data
      return;

    default:
      logger.warn("Unknown recording event type", { event, meetingId, botId });
      return;
  }

  // Update DB for all cases except recording.done (handled separately above)
  try {
    await db
      .update(meeting)
      .set(updateData)
      .where(eq(meeting.id, meetingId));

    logger.info("Updated meeting recording status", {
      meetingId,
      botId,
      event,
      status: updateData.recordingStatus,
    });
  } catch (error) {
    logger.error("Failed to update meeting recording status", {
      error,
      meetingId,
      botId,
      event,
      targetStatus: updateData.recordingStatus,
    });
    return;
  }
}


