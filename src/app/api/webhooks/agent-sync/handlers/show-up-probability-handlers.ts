import { logger } from "~/lib/logger";
import type { WebhookPayload } from "../schemas";

/**
 * Handle show-up probability updated event
 * 
 * The Python backend already updates the database record directly.
 * This handler is for logging and triggering side effects (UI notifications, analytics, etc.).
 */
export async function handleShowUpProbabilityUpdated(
  data: WebhookPayload["data"]
) {
  logger.info("Handling show-up probability updated event", {
    meetingId: data.meeting_id,
    prospectId: data.prospect_id,
    oldProbability: data.old_probability,
    newProbability: data.new_probability,
    probabilityChange: data.probability_change,
    triggerReason: data.trigger_reason,
  });

  if (!data.meeting_id) {
    logger.warn("No meeting_id provided for show-up probability updated event", {
      data,
    });
    return;
  }

  try {
    // Database update is already done by Python backend - no need to duplicate
    // This handler is for side effects like UI notifications, analytics, etc.
    
    logger.info("Show-up probability updated event processed", {
      meetingId: data.meeting_id,
      oldProbability: data.old_probability,
      newProbability: data.new_probability,
      probabilityChange: data.probability_change,
    });

    // Future: Could trigger UI notifications or update prospect engagement metrics
  } catch (error) {
    logger.error("Failed to process show-up probability updated event", {
      meetingId: data.meeting_id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    // Don't throw - webhook processing should continue even if processing fails
  }
}

