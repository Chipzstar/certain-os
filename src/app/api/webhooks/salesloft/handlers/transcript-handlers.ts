import { logger } from "~/lib/logger";
import { env } from "~/env";
import { integrationCredential } from "~/server/db/schema";

/**
 * Salesloft transcript webhook payload structure
 */
export interface TranscriptPayload {
  data: {
    id: string;
    url: string;
    content_type?: string;
    language_code?: string;
    created_at?: string;
    updated_at?: string;
    conversation?: {
      id: string;
      _href?: string;
    };
    [key: string]: unknown;
  };
}

/**
 * Handle conversation_transcript_created webhook event
 */
export async function handleConversationTranscriptCreated(
  payload: TranscriptPayload,
  teamId: string,
  credential: typeof integrationCredential.$inferSelect
): Promise<void> {
  try {
    logger.info("Processing conversation_transcript_created event", {
      teamId,
      credentialId: credential.id,
    });

    // Extract transcript data from payload
    const transcriptData = extractTranscriptData(payload);

    if (!transcriptData) {
      logger.warn("No transcript data found in payload", { payload });
      return;
    }

    // Validate required fields
    if (!transcriptData.id || !transcriptData.url || !transcriptData.conversation_id) {
      logger.warn("Missing required transcript fields", {
        transcriptData,
        teamId,
      });
      return;
    }

    // Forward to Python backend for processing
    await triggerTranscriptProcessing(transcriptData, teamId);

    logger.info("Conversation transcript created event processed", {
      teamId,
      transcriptId: transcriptData.id,
      conversationId: transcriptData.conversation_id,
    });
  } catch (error) {
    logger.error("Error handling conversation_transcript_created", {
      error: error instanceof Error ? error.message : "Unknown error",
      teamId,
    });
    // Don't throw - we've already acknowledged the webhook
  }
}

/**
 * Extract transcript data from webhook payload
 */
function extractTranscriptData(
  payload: unknown
): {
  id: string;
  url: string;
  conversation_id: string;
  language_code?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
} | null {
  try {
    const p = payload as TranscriptPayload;

    // Try data wrapper first
    if (p.data.id && p.data.url && p.data.conversation?.id) {
      return {
        id: p.data.id,
        url: p.data.url,
        conversation_id: p.data.conversation.id,
        language_code: p.data.language_code,
        created_at: p.data.created_at,
        updated_at: p.data.updated_at,
      };
    }

    return null;
  } catch (error) {
    logger.error("Failed to extract transcript data", { error, payload });
    return null;
  }
}

/**
 * Trigger transcript processing in Python backend
 */
async function triggerTranscriptProcessing(
  transcriptData: {
    id: string;
    url: string;
    conversation_id: string;
    language_code?: string;
    created_at?: string;
    updated_at?: string;
    [key: string]: unknown;
  },
  teamId: string
): Promise<void> {
  try {
    const response = await fetch(
      `${env.PYTHON_BACKEND_URL}/api/salesloft/conversation-transcript`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": env.PYTHON_BACKEND_API_KEY,
        },
        body: JSON.stringify({
          transcript_id: transcriptData.id,
          transcript_url: transcriptData.url,
          conversation_id: transcriptData.conversation_id,
          team_id: teamId,
          language_code: transcriptData.language_code,
          created_at: transcriptData.created_at,
          updated_at: transcriptData.updated_at,
        }),
        signal: AbortSignal.timeout(30000), // 30 second timeout
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Python backend transcript processing request failed", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
        transcriptId: transcriptData.id,
        teamId,
      });
      throw new Error(
        `Python backend returned ${response.status}: ${errorText}`
      );
    }

    logger.info("Triggered transcript processing in Python backend", {
      transcriptId: transcriptData.id,
      conversationId: transcriptData.conversation_id,
      teamId,
    });
  } catch (error) {
    logger.error("Failed to trigger transcript processing", {
      error: error instanceof Error ? error.message : "Unknown error",
      transcriptId: transcriptData.id,
      teamId,
    });
    // Don't throw - this is a background process
  }
}


