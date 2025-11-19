import { type NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { logger } from "~/lib/logger";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import {
  handleCallDataRecordCreated,
  handleCallDataRecordUpdated,
} from "./handlers";

/**
 * Webhook endpoint for Salesloft to push call data record events.
 * 
 * POST /api/webhooks/salesloft
 * 
 * Authentication: callback_token verification
 * Header: x-salesloft-signature
 * Header: x-salesloft-event
 * 
 * Events:
 * - call_data_record_created: New call data record created
 * - call_data_record_updated: Call data record updated
 */

/**
 * Verify Salesloft webhook signature using SHA1 HMAC
 */
function verifySalesloftSignature(
  body: string,
  signature: string,
  callbackToken: string
): boolean {
  const hmac = crypto.createHmac("sha1", callbackToken);
  hmac.update(body);
  const expectedSignature = hmac.digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get("x-salesloft-signature");
    const eventType = request.headers.get("x-salesloft-event");

    logger.info("Salesloft webhook request received", {
      hasSignature: !!signature,
      hasEventType: !!eventType,
      bodyLength: body.length,
      userAgent: request.headers.get("user-agent"),
    });

    // Verify required headers are present
    if (!signature) {
      logger.error("Salesloft webhook missing x-salesloft-signature header");
      return NextResponse.json(
        { error: "Missing x-salesloft-signature header" },
        { status: 401 }
      );
    }

    if (!eventType) {
      logger.error("Salesloft webhook missing x-salesloft-event header");
      return NextResponse.json(
        { error: "Missing x-salesloft-event header" },
        { status: 400 }
      );
    }

    // Parse webhook payload
    let payload: unknown;
    try {
      payload = JSON.parse(body);
      logger.debug("Parsed Salesloft webhook payload", { payload });
    } catch (error) {
      logger.error("Invalid JSON payload", { error, body });
      return NextResponse.json(
        {
          error: "Invalid payload",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 400 }
      );
    }

    // Get all Salesloft integrations to find matching callback_token
    const credentials = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.provider, "salesloft"),
          eq(integrationCredential.scope, "company"),
          eq(integrationCredential.status, "active")
        )
      );

    let matchingCredential:
      | (typeof integrationCredential.$inferSelect)
      | null = null;
    let teamId: string | null = null;
    let callbackToken: string | null = null;

    // Try each integration's callback_token to verify the signature
    for (const credential of credentials) {
      if (!credential.metadata) continue;

      try {
        const metadata = JSON.parse(credential.metadata) as {
          webhook_subscriptions?: Record<
            string,
            { id: number; callback_token: string }
          >;
        };

        // Get callback_token from any webhook subscription (they all use the same token)
        const subscriptions = metadata.webhook_subscriptions ?? {};
        const firstSubscription = Object.values(subscriptions)[0];
        if (!firstSubscription?.callback_token) continue;

        const token = firstSubscription.callback_token;

        // Verify signature with this callback_token
        if (verifySalesloftSignature(body, signature, token)) {
          matchingCredential = credential;
          teamId = credential.teamId;
          callbackToken = token;
          break;
        }
      } catch (error) {
        logger.warn("Failed to parse credential metadata or verify signature", {
          credentialId: credential.id,
          error,
        });
        continue;
      }
    }

    if (!matchingCredential || !teamId || !callbackToken) {
      logger.error("No matching integration found for webhook signature", {
        signaturePrefix: signature.substring(0, 8) + "...",
      });
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    logger.info("Salesloft webhook authenticated", {
      teamId,
      credentialId: matchingCredential.id,
      eventType,
    });

    logger.info("Processing Salesloft webhook event", {
      eventType,
      teamId,
    });

    // Route to appropriate handler based on event type from header
    switch (eventType) {
      case "call_data_record_created":
        await handleCallDataRecordCreated(payload, teamId, matchingCredential);
        break;
      case "call_data_record_updated":
        await handleCallDataRecordUpdated(payload, teamId, matchingCredential);
        break;
      default:
        logger.warn("Unknown Salesloft webhook event type", { eventType });
        // Still return 200 to acknowledge receipt
        return NextResponse.json({
          success: true,
          message: "Event type not handled",
          eventType,
        });
    }

    logger.info("Salesloft webhook processed successfully", {
      eventType,
      teamId,
    });

    return NextResponse.json({
      success: true,
      message: "Webhook processed successfully",
      eventType,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("Salesloft webhook processing failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

