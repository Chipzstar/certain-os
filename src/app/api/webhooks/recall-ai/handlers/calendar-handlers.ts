/**
 * Calendar webhook event handlers
 * 
 * Handles Calendar V2 webhook events from Recall.ai:
 * - calendar.sync_events: Forward to Python backend for bot scheduling
 * - calendar.deleted: Forward to Python backend for cleanup
 */

import { logger } from "~/lib/logger";
import { pythonClient } from "~/lib/python-client";
import type { CalendarData, CalendarEvent } from "../schemas";

/**
 * Handle calendar webhook events
 * 
 * Forwards calendar events to Python backend for processing.
 * Python backend handles:
 * - Fetching calendar events from Recall.ai
 * - Scheduling/removing bots based on event criteria
 * - Database updates
 */
export async function handleCalendarEvent(
  event: CalendarEvent,
  data: CalendarData
): Promise<void> {
  const calendarId = data.calendar_id;
  const lastUpdatedTs = data.last_updated_ts;

  logger.info("Processing calendar webhook event", {
    event,
    calendarId,
  });

  try {
    if (event === "calendar.sync_events") {
      // Forward to Python backend for bot scheduling
      logger.info("Forwarding calendar sync to Python backend", {
        backendUrl: pythonClient.defaults.baseURL,
        calendarId,
        lastUpdatedTs,
      });

      // Call Python backend asynchronously (fire and forget)
      // Python backend will process sync in background
      void pythonClient.post("/api/calendar/process-sync", {
        calendar_id: calendarId,
        last_updated_ts: lastUpdatedTs,
      }).catch((error: unknown) => {
        logger.error("Failed to forward calendar sync to Python backend", {
          error: error instanceof Error ? error.message : String(error),
          calendarId,
        });
      });

      logger.info("Calendar sync forwarded to Python backend", {
        calendarId,
      });
    } else if (event === "calendar.deleted") {
      // Forward to Python backend for cleanup
      logger.info("Forwarding calendar deletion to Python backend", {
        calendarId,
      });

      await pythonClient.post("/api/calendar/handle-deletion", {
        calendar_id: calendarId,
      });

      logger.info("Calendar deletion processed", {
        calendarId,
      });
    } else {
      logger.warn("Unknown calendar event type", { event });
    }
  } catch (error) {
    logger.error("Error handling calendar event", {
      error: error instanceof Error ? error.message : String(error),
      event,
      calendarId,
    });
    // Don't throw - we want to return 200 to Recall.ai even if Python backend fails
    // Python backend can retry via its own mechanisms
  }
}

