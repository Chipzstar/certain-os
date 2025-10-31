import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import { findMeetingByBotId, mapBotEventToStatus, triggerTranscriptProcessing } from "../utils";
import type { BotData, MeetingUpdateData } from "../schemas";


/**
 * Handle bot lifecycle events
 */
export async function handleBotEvent(event: string, data: BotData) {
  logger.info("Handling bot event", {
    event,
    botId: data.id,
  });

  const meetingRecord = await findMeetingByBotId(data.id);

  if (!meetingRecord) {
    logger.warn("No meeting found for bot ID", { botId: data.id });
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
      await triggerTranscriptProcessing(meetingRecord.id, data.id);
      return;
    }
  }

  // Handle errors
  if (event === "bot.fatal" || event === "bot.recording_permission_denied") {
    const statusChanges = data.status_changes ?? [];
    const latestStatus = statusChanges[statusChanges.length - 1];
    updateData.recordingError = latestStatus?.message ?? `Recording ${event === "bot.fatal" ? "failed" : "permission denied"}`;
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
    await triggerTranscriptProcessing(meetingRecord.id, data.id);
  }
}


