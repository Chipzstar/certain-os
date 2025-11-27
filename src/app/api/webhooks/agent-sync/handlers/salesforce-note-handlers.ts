import { logger } from "~/lib/logger";
import type { WebhookPayload } from "../schemas";

/**
 * Handle salesforce_note_created event
 * Logs successful Salesforce note creation for audit trail
 */
export async function handleSalesforceNoteCreated(
  data: WebhookPayload["data"]
) {
  logger.info("Salesforce note created", {
    touchpointType: data.touchpoint_type,
    touchpointId: data.touchpoint_id,
    teamId: data.team_id,
    notesCreated: data.notes_created,
  });

  // Note: The actual note records are already created in the database
  // by the Python service. This handler is just for logging/monitoring.
  
  // Future enhancements could include:
  // - Sending real-time notifications to the dashboard
  // - Updating UI state via websockets
  // - Triggering additional workflows
}

/**
 * Handle salesforce_note_failed event
 * Logs failed Salesforce note creation for monitoring and alerting
 */
export async function handleSalesforceNoteFailed(data: WebhookPayload["data"]) {
  logger.error("Salesforce note creation failed", {
    touchpointType: data.touchpoint_type,
    touchpointId: data.touchpoint_id,
    teamId: data.team_id,
    notesFailed: data.notes_failed,
    errorMessage: data.error_message,
  });

  // Note: Failed note records are already logged in the database
  // by the Python service with status='failed' and error_message.
  
  // Future enhancements could include:
  // - Sending alerts to team managers
  // - Creating retry tasks
  // - Updating dashboard with error notifications
}

