import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import type { WebhookPayload } from "../schemas";
import type { MeetingUpdateData } from "../../recall-ai/schemas";

/**
 * Handle recording started event
 */
export async function handleRecordingStarted(data: WebhookPayload["data"]) {
  logger.info("Handling recording started event", {
    meetingId: data.meeting_id,
    botId: data.bot_id,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for recording started event");
    return;
  }

  await db
    .update(meeting)
    .set({
      recordingStatus: "recording",
      updatedAt: new Date(data.timestamp),
    })
    .where(eq(meeting.id, data.meeting_id));

  logger.info("Updated meeting recording status to recording", {
    meetingId: data.meeting_id,
  });
}

/**
 * Handle recording processing event
 */
export async function handleRecordingProcessed(data: WebhookPayload["data"]) {
  logger.info("Handling recording processed event", {
    meetingId: data.meeting_id,
    botId: data.bot_id,
    bdrId: data.bdr_id,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for recording processed event");
    return;
  }

  await db
    .update(meeting)
    .set({
      recordingStatus: "processing",
      recordingUrl: data.recording_url,
      updatedAt: new Date(data.timestamp),
    })
    .where(eq(meeting.id, data.meeting_id));

  logger.info("Updated meeting recording status to processed", {
    meetingId: data.meeting_id,
  });
}

/**
 * Handle recording insights ready event
 */
export async function handleRecordingInsightsReady(data: WebhookPayload["data"]) {
  logger.info("Handling recording insights ready event", {
    meetingId: data.meeting_id,
    botId: data.bot_id,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for recording insights ready event");
    return;
  }

  const updateData: MeetingUpdateData = {
    recordingStatus: "completed",
    updatedAt: new Date(data.timestamp),
  };

  // Extract AI insights from metadata if available
  if (data.metadata) {
    if (data.metadata.summary) {
      updateData.aiSummary = data.metadata.summary as MeetingUpdateData["aiSummary"];
    }
    if (data.metadata.action_items) {
      updateData.aiActionItems = JSON.stringify(data.metadata.action_items);
    }
    if (data.metadata.sentiment) {
      updateData.sentiment = data.metadata.sentiment as MeetingUpdateData["sentiment"];
    }
    if (data.metadata.suggested_actions) {
      updateData.suggestedActions = JSON.stringify(data.metadata.suggested_actions);
    }
  }

  await db
    .update(meeting)
    .set(updateData)
    .where(eq(meeting.id, data.meeting_id));

  logger.info("Updated meeting with AI insights", {
    meetingId: data.meeting_id,
    hasSummary: !!updateData.aiSummary,
    hasActionItems: !!updateData.aiActionItems,
  });
}

/**
 * Handle recording failed event
 */
export async function handleRecordingFailed(data: WebhookPayload["data"]) {
  logger.error("Handling recording failed event", {
    meetingId: data.meeting_id,
    botId: data.bot_id,
    error: data.error_message,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for recording failed event");
    return;
  }

  await db
    .update(meeting)
    .set({
      recordingStatus: "failed",
      recordingError: data.error_message ?? "Unknown error",
      updatedAt: new Date(data.timestamp),
    })
    .where(eq(meeting.id, data.meeting_id));

  logger.info("Updated meeting recording status to failed", {
    meetingId: data.meeting_id,
    error: data.error_message,
  });
}


