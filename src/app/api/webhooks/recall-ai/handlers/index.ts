/**
 * Recall.ai webhook event handlers
 * 
 * This module exports handlers for Recall.ai webhook events:
 * - Bot handlers: Bot lifecycle events (joining, recording, completed, failed)
 * - Transcript handlers: Transcript processing events
 * - Recording handlers: Recording lifecycle events (processing, done, failed, deleted)
 * - Calendar handlers: Calendar V2 events (sync_events, deleted)
 */

export { handleBotEvent } from "./bot-handlers";
export { handleTranscriptEvent } from "./transcript-handlers";
export { handleRecordingEvent } from "./recording-handlers";
export { handleCalendarEvent } from "./calendar-handlers";


