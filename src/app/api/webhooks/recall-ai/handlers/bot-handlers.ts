import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { findMeetingByBotId, mapBotEventToStatus, triggerTranscriptProcessing } from "../utils";
import type { BotData, MeetingUpdateData } from "../schemas";


/**
 * Handle bot lifecycle events
 * 
 * Webhook structure from Recall.ai:
 * {
 *   event: "bot.joining_call",
 *   data: {
 *     data: { code: string, sub_code: string | null, updated_at: string },
 *     bot: { id: string, metadata: object }
 *   }
 * }
 */
export async function handleBotEvent(event: string, data: BotData) {
  const botId = data.bot.id;
  
  logger.info("Handling bot event", {
    event,
    botId,
    code: data.data.code,
    subCode: data.data.sub_code,
  });

  const meetingRecord = await findMeetingByBotId(botId);

  if (!meetingRecord) {
    logger.warn("No meeting found for bot ID", { botId });
    return;
  }

  const newStatus = mapBotEventToStatus(event);
  const updateData: MeetingUpdateData = {
    recordingStatus: newStatus,
    updatedAt: new Date(),
  };

  // Track recording start time
  if (event === "bot.in_call_recording" && !meetingRecord.recordingStartedAt) {
    updateData.recordingStartedAt = new Date();
  }

  // Track recording completion
  if (event === "bot.done") {
    updateData.recordingCompletedAt = new Date();
    updateData.hasRecording = true;

    // Calculate duration if we have start time
    if (meetingRecord.recordingStartedAt) {
      const durationMs = updateData.recordingCompletedAt.getTime() - meetingRecord.recordingStartedAt.getTime();
      await db
        .update(meeting)
        .set({
          ...updateData,
          recordingDuration: Math.floor(durationMs / 1000),
        })
        .where(eq(meeting.id, meetingRecord.id));
      
      // Trigger Python backend processing
      await triggerTranscriptProcessing(meetingRecord.id, botId);
      return;
    }
  }

  // Handle errors - use sub_code from the nested data field
  if (event === "bot.fatal" || event === "bot.recording_permission_denied") {
    const errorMessage = data.data.sub_code 
      ? `Recording ${event === "bot.fatal" ? "failed" : "permission denied"}: ${data.data.sub_code}`
      : `Recording ${event === "bot.fatal" ? "failed" : "permission denied"}`;
    updateData.recordingError = errorMessage;
    updateData.recordingStatus = "failed";
  }

  await db
    .update(meeting)
    .set(updateData)
    .where(eq(meeting.id, meetingRecord.id));

  logger.info("Updated meeting recording status", {
    meetingId: meetingRecord.id,
    status: newStatus,
    event,
  });

  // Trigger Python backend processing when recording is done
  if (event === "bot.done") {
    await triggerTranscriptProcessing(meetingRecord.id, botId);
  }
}


