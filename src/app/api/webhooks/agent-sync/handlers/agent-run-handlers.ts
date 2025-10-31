import { db } from "~/server/db";
import { agentRun } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";
import type { WebhookPayload } from "../schemas";

/**
 * Handle email sync complete event
 */
export async function handleEmailSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling email sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for email sync complete event", {
      data,
    });
  }
}

/**
 * Handle calendar sync complete event
 */
export async function handleCalendarSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling calendar sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for calendar sync complete event", {
      data,
    });
  }
}

/**
 * Handle Calendar V2 sync complete event (webhook-driven)
 * 
 * This is triggered by Recall.ai Calendar V2 webhook processing,
 * not by agent runs, so it doesn't update agent_run records.
 */
export async function handleCalendarV2SyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling Calendar V2 sync complete event", {
    calendarId: data.calendar_id,
    eventsProcessed: data.events_processed,
    botsScheduled: data.bots_scheduled,
    botsRemoved: data.bots_removed,
  });

  // Log sync metrics for monitoring
  // Note: Calendar V2 sync is not tied to agent_run records since it's webhook-driven
  logger.info("Calendar V2 sync completed", {
    calendar_id: data.calendar_id,
    events_processed: data.events_processed ?? 0,
    bots_scheduled: data.bots_scheduled ?? 0,
    bots_removed: data.bots_removed ?? 0,
    timestamp: data.timestamp,
  });

  // Future: Could trigger UI refresh notifications or update calendar sync status
}

/**
 * Handle call sync complete event
 */
export async function handleCallSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling call sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for call sync complete event", {
      data,
    });
  }
}

/**
 * Handle agent error event
 */
export async function handleAgentError(data: WebhookPayload["data"]) {
  logger.error("Handling agent error event", {
    bdrId: data.bdr_id,
    errorMessage: data.error_message,
  });

  if (data.agent_run_id) {
    // Update existing agent run with error status
    await db
      .update(agentRun)
      .set({
        status: data.processed && data.processed > 0 ? "partial" : "failed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        errorMessage: data.error_message ?? "Unknown error",
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run with error status", {
      agentRunId: data.agent_run_id,
      status: data.processed && data.processed > 0 ? "partial" : "failed",
    });
  } else {
    logger.warn("No agent_run_id provided for agent error event", {
      data,
    });
  }
}


