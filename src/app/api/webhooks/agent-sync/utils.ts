import { createHmac, timingSafeEqual } from "crypto";
import { env } from "~/env";
import { logger } from "~/lib/logger";

/**
 * Verify webhook signature using HMAC SHA-256
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string | null
): boolean {
  if (!signature) {
    return false;
  }

  try {
    // Create HMAC using the webhook secret
    const hmac = createHmac("sha256", env.WEBHOOK_SECRET);
    hmac.update(payload);
    const expectedSignature = hmac.digest("hex");

    // Use timing-safe comparison to prevent timing attacks
    const signatureBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (signatureBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(signatureBuffer, expectedBuffer);
  } catch (error) {
    logger.error("Webhook signature verification failed", { error });
    return false;
  }
}

/**
 * Map webhook event to agent type for database
 */
export function getAgentTypeFromEvent(event: string): string {
  const eventMap: Record<string, string> = {
    email_sync_complete: "gmail_monitor",
    calendar_sync_complete: "calendar_sync",
    call_sync_complete: "salesforce_sync",
    agent_error: "unknown", // Will be overridden by metadata if available
  };
  return eventMap[event] ?? "unknown";
}


