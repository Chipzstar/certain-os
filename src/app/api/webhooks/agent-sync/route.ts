import { type NextRequest, NextResponse } from "next/server";
import { logger } from "~/lib/logger";
import { WebhookPayloadSchema, type WebhookPayload } from "./schemas";
import { verifyWebhookSignature } from "./utils";
import {
  handleEmailSyncComplete,
  handleCalendarSyncComplete,
  handleCalendarV2SyncComplete,
  handleCallSyncComplete,
  handleAgentError,
  handleRecordingStarted,
  handleRecordingProcessed,
  handleRecordingInsightsReady,
  handleRecordingFailed,
  handleTranscriptProcessed,
  handleTranscriptFailed,
  handleSalesforceNoteCreated,
  handleSalesforceNoteFailed,
  handleCrmActionCreated,
  handleSlackMessageSent,
  handleMeetingFeedbackCreated,
  handleMeetingAnalysisUpdated,
  handleEngagementScoreUpdated,
  handleShowUpProbabilityUpdated,
  handleAccountSynced,
  handleProspectSynced,
  handleCallInsightCreated,
} from "./handlers";

/**
 * Webhook endpoint for Python agents to push real-time updates to the dashboard.
 * 
 * POST /api/webhooks/agent-sync
 * 
 * Authentication: HMAC SHA-256 signature verification
 * Header: x-webhook-signature
 * 
 * Agent Run Events:
 * - email_sync_complete: Email processing finished
 * - calendar_sync_complete: Calendar sync finished
 * - call_sync_complete: Call data synced
 * - agent_error: Agent encountered error
 * 
 * Recording Events:
 * - recording_started: Recording bot started for meeting
 * - recording_processed: Recording is processed
 * - recording_insights_ready: AI insights generated from recording
 * - recording_failed: Recording failed
 */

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
      logger.error("Webhook signature verification failed");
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
      logger.debug("Webhook payload details", { payload: jsonPayload });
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
      case "calendar_v2_sync_complete":
        await handleCalendarV2SyncComplete(payload.data);
        break;
      case "call_sync_complete":
        await handleCallSyncComplete(payload.data);
        break;
      case "agent_error":
        await handleAgentError(payload.data);
        break;
      case "recording_started":
        await handleRecordingStarted(payload.data);
        break;
      case "recording_processed":
        await handleRecordingProcessed(payload.data);
        break;
      case "recording_insights_ready":
        await handleRecordingInsightsReady(payload.data);
        break;
      case "recording_failed":
        await handleRecordingFailed(payload.data);
        break;
      case "transcript_processed":
        await handleTranscriptProcessed(payload.data);
        break;
      case "transcript_failed":
        await handleTranscriptFailed(payload.data);
        break;
      case "salesforce_note_created":
        await handleSalesforceNoteCreated(payload.data);
        break;
      case "salesforce_note_failed":
        await handleSalesforceNoteFailed(payload.data);
        break;
      case "crm_action_created":
        await handleCrmActionCreated(payload.data);
        break;
      case "slack_message_sent":
        await handleSlackMessageSent(payload.data);
        break;
      case "meeting_feedback_created":
        await handleMeetingFeedbackCreated(payload.data);
        break;
      case "meeting_analysis_updated":
        await handleMeetingAnalysisUpdated(payload.data);
        break;
      case "engagement_score_updated":
        await handleEngagementScoreUpdated(payload.data);
        break;
      case "show_up_probability_updated":
        await handleShowUpProbabilityUpdated(payload.data);
        break;
      case "account_synced":
        await handleAccountSynced(payload.data);
        break;
      case "prospect_synced":
        await handleProspectSynced(payload.data);
        break;
      case "call_insight_created":
        await handleCallInsightCreated(payload.data);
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

