/**
 * Recall.ai webhook event handlers
 * 
 * This module exports handlers for Recall.ai webhook events:
 * - Bot handlers: Bot lifecycle events (joining, recording, completed, failed)
 * - Transcript handlers: Transcript processing events
 */

export { handleBotEvent } from "./bot-handlers";
export { handleTranscriptEvent } from "./transcript-handlers";


