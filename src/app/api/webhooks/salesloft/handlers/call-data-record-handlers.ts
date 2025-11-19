import { logger } from "~/lib/logger";
import { env } from "~/env";
import type { integrationCredential } from "~/server/db/schema";

/**
 * Handle call_data_record_created webhook event
 */
export async function handleCallDataRecordCreated(
  payload: unknown,
  teamId: string,
  credential: typeof integrationCredential.$inferSelect
): Promise<void> {
  try {
    logger.info("Processing call_data_record_created event", {
      teamId,
      credentialId: credential.id,
    });

    // Extract call data record from payload
    const callDataRecord = extractCallDataRecord(payload);

    if (!callDataRecord) {
      logger.warn("No call data record found in payload", { payload });
      return;
    }

    // Forward to Python backend for AI analysis
    await triggerCallAnalysis(callDataRecord, teamId);

    logger.info("Call data record created event processed", {
      teamId,
      callDataRecordId: callDataRecord.id,
    });
  } catch (error) {
    logger.error("Error handling call_data_record_created", {
      error: error instanceof Error ? error.message : "Unknown error",
      teamId,
    });
    // Don't throw - we've already acknowledged the webhook
  }
}

/**
 * Handle call_data_record_updated webhook event
 */
export async function handleCallDataRecordUpdated(
  payload: unknown,
  teamId: string,
  credential: typeof integrationCredential.$inferSelect
): Promise<void> {
  try {
    logger.info("Processing call_data_record_updated event", {
      teamId,
      credentialId: credential.id,
    });

    // Extract call data record from payload
    const callDataRecord = extractCallDataRecord(payload);

    if (!callDataRecord) {
      logger.warn("No call data record found in payload", { payload });
      return;
    }

    // Forward to Python backend for AI analysis
    await triggerCallAnalysis(callDataRecord, teamId);

    logger.info("Call data record updated event processed", {
      teamId,
      callDataRecordId: callDataRecord.id,
    });
  } catch (error) {
    logger.error("Error handling call_data_record_updated", {
      error: error instanceof Error ? error.message : "Unknown error",
      teamId,
    });
    // Don't throw - we've already acknowledged the webhook
  }
}

/**
 * Extract call data record from webhook payload
 */
function extractCallDataRecord(
  payload: unknown
): { id: string | number; [key: string]: unknown } | null {
  try {
    // Salesloft webhook payload structure may vary
    // Try common patterns
    const p = payload as {
      data?: { id?: string | number; [key: string]: unknown };
      call_data_record?: { id?: string | number; [key: string]: unknown };
      id?: string | number;
      [key: string]: unknown;
    };

    if (p.data?.id) {
      return p.data as { id: string | number; [key: string]: unknown };
    }
    if (p.call_data_record?.id) {
      return p.call_data_record as {
        id: string | number;
        [key: string]: unknown;
      };
    }
    if (p.id) {
      return p as { id: string | number; [key: string]: unknown };
    }

    return null;
  } catch (error) {
    logger.error("Failed to extract call data record", { error, payload });
    return null;
  }
}

/**
 * Trigger call analysis in Python backend
 */
async function triggerCallAnalysis(
  callDataRecord: { id: string | number; [key: string]: unknown },
  teamId: string
): Promise<void> {
  try {
    const response = await fetch(
      `${env.PYTHON_BACKEND_URL}/api/salesloft/call-data-record`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": env.PYTHON_BACKEND_API_KEY,
        },
        body: JSON.stringify({
          call_data_record_id: callDataRecord.id,
          team_id: teamId,
          call_data_record: callDataRecord,
        }),
        signal: AbortSignal.timeout(30000), // 30 second timeout
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Python backend call analysis request failed", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
        callDataRecordId: callDataRecord.id,
        teamId,
      });
      throw new Error(
        `Python backend returned ${response.status}: ${errorText}`
      );
    }

    logger.info("Triggered call analysis in Python backend", {
      callDataRecordId: callDataRecord.id,
      teamId,
    });
  } catch (error) {
    logger.error("Failed to trigger call analysis", {
      error: error instanceof Error ? error.message : "Unknown error",
      callDataRecordId: callDataRecord.id,
      teamId,
    });
    // Don't throw - this is a background process
  }
}

