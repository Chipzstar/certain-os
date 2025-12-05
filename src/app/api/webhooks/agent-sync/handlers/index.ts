/**
 * Webhook event handlers
 * 
 * This module exports all webhook event handlers organized by domain:
 * - Agent run handlers: email, calendar, call sync events
 * - Recording handlers: meeting recording lifecycle events
 */

export {
  handleEmailSyncComplete,
  handleCalendarSyncComplete,
  handleCalendarV2SyncComplete,
  handleCallSyncComplete,
  handleAgentError,
} from "./agent-run-handlers";

export {
  handleRecordingStarted,
  handleRecordingProcessed,
  handleRecordingInsightsReady,
  handleRecordingFailed,
} from "./recording-handlers";

export {
  handleTranscriptProcessed,
  handleTranscriptFailed,
} from "./transcript-handlers";

export {
  handleSalesforceNoteCreated,
  handleSalesforceNoteFailed,
} from "./salesforce-note-handlers";

export { handleShowUpProbabilityUpdated } from "./show-up-probability-handlers";
