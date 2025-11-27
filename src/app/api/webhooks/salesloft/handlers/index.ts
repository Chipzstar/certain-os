/**
 * Salesloft webhook event handlers
 * 
 * Handles call data record events and transcript events from Salesloft webhooks
 */

export {
  handleCallDataRecordCreated,
  handleCallDataRecordUpdated,
} from "./call-data-record-handlers";

export {
  handleConversationTranscriptCreated,
} from "./transcript-handlers";

