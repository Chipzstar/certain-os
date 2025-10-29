import { type NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import { env } from "~/env";
import { db } from "~/server/db";
import { agentRun } from "~/server/db/schema";
import { logger } from "~/lib/logger";
import { eq } from "drizzle-orm";

/**
 * Webhook endpoint for Python agents to push real-time updates to the dashboard.
 * 
 * POST /api/webhooks/agent-sync
 * 
 * Authentication: HMAC SHA-256 signature verification
 * Header: x-webhook-signature
 * 
 * Events:
 * - email_sync_complete: Email processing finished
 * - calendar_sync_complete: Calendar sync finished
 * - call_sync_complete: Call data synced
 * - agent_error: Agent encountered error
 */

// Define webhook event types
const WebhookEventSchema = z.enum([
  "email_sync_complete",
  "calendar_sync_complete", 
  "call_sync_complete",
  "agent_error"
]);

// Base webhook payload schema
const WebhookPayloadSchema = z.object({
  event: WebhookEventSchema,
  data: z.object({
    bdr_id: z.string().uuid().optional(),
    team_id: z.string().uuid().optional(),
    company_id: z.string().uuid().optional(),
    agent_run_id: z.string().uuid().optional(),
    processed: z.number().optional(),
    failed: z.number().optional(),
    error_message: z.string().optional(),
    timestamp: z.string().datetime(),
    metadata: z.record(z.unknown()).optional(),
  }),
});

type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;

/**
 * Verify webhook signature using HMAC SHA-256
 */
function verifyWebhookSignature(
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
function getAgentTypeFromEvent(event: string): string {
  const eventMap: Record<string, string> = {
    email_sync_complete: "gmail_monitor",
    calendar_sync_complete: "calendar_sync",
    call_sync_complete: "salesforce_sync",
    agent_error: "unknown", // Will be overridden by metadata if available
  };
  return eventMap[event] ?? "unknown";
}

/**
 * Handle email sync complete event
 */
async function handleEmailSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling email sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for email sync complete event", {
      data,
    });
  }
}

/**
 * Handle calendar sync complete event
 */
async function handleCalendarSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling calendar sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for calendar sync complete event", {
      data,
    });
  }
}

/**
 * Handle call sync complete event
 */
async function handleCallSyncComplete(data: WebhookPayload["data"]) {
  logger.info("Handling call sync complete event", {
    bdrId: data.bdr_id,
    processed: data.processed,
  });

  if (data.agent_run_id) {
    // Update existing agent run
    await db
      .update(agentRun)
      .set({
        status: "completed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run status", {
      agentRunId: data.agent_run_id,
      status: "completed",
    });
  } else {
    logger.warn("No agent_run_id provided for call sync complete event", {
      data,
    });
  }
}

/**
 * Handle agent error event
 */
async function handleAgentError(data: WebhookPayload["data"]) {
  logger.error("Handling agent error event", {
    bdrId: data.bdr_id,
    errorMessage: data.error_message,
  });

  if (data.agent_run_id) {
    // Update existing agent run with error status
    await db
      .update(agentRun)
      .set({
        status: data.processed && data.processed > 0 ? "partial" : "failed",
        completedAt: new Date(data.timestamp),
        itemsProcessed: data.processed ?? 0,
        itemsFailed: data.failed ?? 0,
        errorMessage: data.error_message ?? "Unknown error",
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .where(eq(agentRun.id, data.agent_run_id));

    logger.info("Updated agent run with error status", {
      agentRunId: data.agent_run_id,
      status: data.processed && data.processed > 0 ? "partial" : "failed",
    });
  } else {
    logger.warn("No agent_run_id provided for agent error event", {
      data,
    });
  }
}

/**
 * POST handler for webhook events
 */
export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get("x-webhook-signature");

    logger.info("Webhook request received", {
      hasSignature: !!signature,
      bodyLength: body.length,
      userAgent: request.headers.get("user-agent"),
    });

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature)) {
      logger.error("Webhook signature verification failed", {
        signature,
      });
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Parse and validate webhook payload
    let payload: WebhookPayload;
    try {
      const jsonPayload = JSON.parse(body) as WebhookPayload;
      logger.debug("Parsed webhook payload");
      console.log(JSON.stringify(jsonPayload, null, 2));
      payload = WebhookPayloadSchema.parse(jsonPayload);
    } catch (error) {
      logger.error("Invalid webhook payload", { error, body });
      return NextResponse.json(
        {
          error: "Invalid payload",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 400 }
      );
    }

    logger.info("Processing webhook event", {
      event: payload.event,
      bdrId: payload.data.bdr_id,
      agentRunId: payload.data.agent_run_id,
    });

    // Route to appropriate handler based on event type
    switch (payload.event) {
      case "email_sync_complete":
        await handleEmailSyncComplete(payload.data);
        break;
      case "calendar_sync_complete":
        await handleCalendarSyncComplete(payload.data);
        break;
      case "call_sync_complete":
        await handleCallSyncComplete(payload.data);
        break;
      case "agent_error":
        await handleAgentError(payload.data);
        break;
      default:
        logger.warn("Unknown webhook event type", { event: payload.event });
        return NextResponse.json(
          { error: "Unknown event type" },
          { status: 400 }
        );
    }

    logger.info("Webhook processed successfully", {
      event: payload.event,
      agentRunId: payload.data.agent_run_id,
    });

    return NextResponse.json({
      success: true,
      message: "Webhook processed successfully",
      event: payload.event,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("Webhook processing failed", {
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

