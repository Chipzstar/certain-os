import { db } from "~/server/db";
import { meeting } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import type { WebhookPayload } from "../schemas";
import type { MeetingUpdateData } from "../../recall-ai/schemas";

/**
 * Safe timestamp parser - returns current date if invalid
 */
function safeTimestamp(timestamp?: string | Date): Date {
  if (!timestamp) return new Date();
  
  try {
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
    return isNaN(date.getTime()) ? new Date() : date;
  } catch {
    return new Date();
  }
}

/**
 * Handle recording started event
 */
export async function handleRecordingStarted(data: WebhookPayload["data"]) {
  const meetingId = data.meeting_id;
  const botId = data.bot_id;

  logger.info("Handling recording started event", {
    meetingId,
    botId,
  });

  if (!meetingId) {
    logger.warn("No meeting_id provided for recording started event", {
      botId,
    });
    return;
  }

  try {
    await db
      .update(meeting)
      .set({
        recordingStatus: "recording",
        updatedAt: safeTimestamp(data.timestamp),
      })
      .where(eq(meeting.id, meetingId));

    logger.info("Updated meeting recording status to recording", {
      meetingId,
      botId,
    });
  } catch (error) {
    logger.error("Failed to update meeting recording status to recording", {
      error,
      meetingId,
      botId,
      event: "recording.started",
    });
    
    // Try to mark as failed
    try {
      await db
        .update(meeting)
        .set({
          recordingStatus: "failed",
          recordingError: "Database update failed during recording start",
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
}

/**
 * Handle recording processing event
 */
export async function handleRecordingProcessed(data: WebhookPayload["data"]) {
  const meetingId = data.meeting_id;
  const botId = data.bot_id;
  const bdrId = data.bdr_id;

  logger.info("Handling recording processed event", {
    meetingId,
    botId,
    bdrId,
  });

  if (!meetingId) {
    logger.warn("No meeting_id provided for recording processed event", {
      botId,
      bdrId,
    });
    return;
  }

  try {
    await db
      .update(meeting)
      .set({
        recordingStatus: "processing",
        recordingUrl: data.recording_url,
        updatedAt: safeTimestamp(data.timestamp),
      })
      .where(eq(meeting.id, meetingId));

    logger.info("Updated meeting recording status to processed", {
      meetingId,
      botId,
      bdrId,
    });
  } catch (error) {
    logger.error("Failed to update meeting recording status to processing", {
      error,
      meetingId,
      botId,
      bdrId,
      event: "recording.processed",
    });
    
    // Try to mark as failed
    try {
      await db
        .update(meeting)
        .set({
          recordingStatus: "failed",
          recordingError: "Database update failed during recording processing",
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
}

/**
 * Handle recording insights ready event
 */
export async function handleRecordingInsightsReady(data: WebhookPayload["data"]) {
  const meetingId = data.meeting_id;
  const botId = data.bot_id;

  logger.info("Handling recording insights ready event", {
    meetingId,
    botId,
  });

  if (!meetingId) {
    logger.warn("No meeting_id provided for recording insights ready event", {
      botId,
    });
    return;
  }

  let updateData: MeetingUpdateData;
  try {
    updateData = {
      recordingStatus: "completed",
      updatedAt: safeTimestamp(data.timestamp),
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
  } catch (error) {
    logger.error("Failed to build update payload for recording insights", {
      error,
      meetingId,
      botId,
      event: "recording.insights_ready",
    });
    
    // Try to mark as failed with minimal update
    try {
      await db
        .update(meeting)
        .set({
          recordingStatus: "failed",
          recordingError: "Failed to process AI insights metadata",
          updatedAt: new Date(),
        })
        .where(eq(meeting.id, meetingId));
    } catch (fallbackError) {
      logger.error("Failed to mark recording as failed after metadata error", {
        error: fallbackError,
        meetingId,
        botId,
      });
    }
    return;
  }

  try {
    await db
      .update(meeting)
      .set(updateData)
      .where(eq(meeting.id, meetingId));

    logger.info("Updated meeting with AI insights", {
      meetingId,
      botId,
      hasSummary: !!updateData.aiSummary,
      hasActionItems: !!updateData.aiActionItems,
      hasSentiment: !!updateData.sentiment,
      hasSuggestedActions: !!updateData.suggestedActions,
    });
  } catch (error) {
    logger.error("Failed to update meeting with AI insights", {
      error,
      meetingId,
      botId,
      event: "recording.insights_ready",
    });
    
    // Try to mark as failed
    try {
      await db
        .update(meeting)
        .set({
          recordingStatus: "failed",
          recordingError: "Database update failed while saving AI insights",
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
}

/**
 * Handle recording failed event
 */
export async function handleRecordingFailed(data: WebhookPayload["data"]) {
  const meetingId = data.meeting_id;
  const botId = data.bot_id;
  const errorMessage = data.error_message ?? "Unknown error";

  logger.error("Handling recording failed event", {
    meetingId,
    botId,
    error: errorMessage,
  });

  if (!meetingId) {
    logger.warn("No meeting_id provided for recording failed event", {
      botId,
      error: errorMessage,
    });
    return;
  }

  try {
    await db
      .update(meeting)
      .set({
        recordingStatus: "failed",
        recordingError: errorMessage,
        updatedAt: safeTimestamp(data.timestamp),
      })
      .where(eq(meeting.id, meetingId));

    logger.info("Updated meeting recording status to failed", {
      meetingId,
      botId,
      error: errorMessage,
    });
  } catch (error) {
    logger.error("Failed to update meeting recording status to failed (DB error)", {
      error,
      meetingId,
      botId,
      originalError: errorMessage,
      event: "recording.failed",
    });
    // Don't attempt a fallback here since we're already handling a failure case
    // Just log the error and return to prevent unhandled promise rejection
    return;
  }
}


