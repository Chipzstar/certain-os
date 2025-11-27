import { eq } from "drizzle-orm";
import { logger } from "~/lib/logger";
import { db } from "~/server/db";
import {
  slackMessage,
  meetingFeedback,
  callInsight,
  agentRun,
} from "~/server/db/schema";
import type { WebhookPayload } from "../schemas";
import { safeJsonParse } from "~/lib/utils";
import type { AgentRunMetadata } from "../types";
import { env } from "~/env";

/**
 * Handle crm_action_created event
 * Updates crmAction.agentRunId when a CRM action is logged
 */
export async function handleCrmActionCreated(data: WebhookPayload["data"]) {
  logger.info("CRM action created", {
    agentRunId: data.agent_run_id,
    touchpointType: data.touchpoint_type,
    touchpointId: data.touchpoint_id,
    teamId: data.team_id,
    tasksCreated: data.tasks_created,
    stageUpdates: data.stage_updates,
  });

  // The CRM action record is already created in the database by the Python service
  // with the agentRunId field populated, so we don't need to update it here.
  // This handler is primarily for logging and potential future enhancements.

  // Update agentRun metadata with action details for audit trail
  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          crm_actions: [],
        })

        metadata.crm_actions?.push({
          touchpoint_type: data.touchpoint_type,
          touchpoint_id: data.touchpoint_id,
          tasks_created: data.tasks_created,
          stage_updates: data.stage_updates,
          actions: data.actions ?? [],
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with CRM action details", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}

/**
 * Handle slack_message_sent event
 * Updates slackMessage.agentRunId when a Slack message is sent
 */
export async function handleSlackMessageSent(data: WebhookPayload["data"]) {
  logger.info("Slack message sent", {
    agentRunId: data.agent_run_id,
    actionId: data.action_id,
    teamId: data.team_id,
  });

  // Update the slackMessage record with agentRunId if provided
  if (data.agent_run_id && data.action_id) {
    try {
      await db
        .update(slackMessage)
        .set({
          agentRunId: data.agent_run_id,
        })
        .where(eq(slackMessage.id, data.action_id));

      logger.info("Updated slack message with agent run ID", {
        messageId: data.action_id,
        agentRunId: data.agent_run_id,
      });
    } catch (error) {
      logger.error("Failed to update slack message", {
        error: error instanceof Error ? error.message : "Unknown error",
        messageId: data.action_id,
      });
    }
  }

  // Update agentRun metadata
  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          slack_messages: [],
        })
        metadata.slack_messages?.push({
          message_id: data.action_id,
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata for slack message", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}

/**
 * Handle meeting_feedback_created event
 * Updates meetingFeedback.agentRunId when meeting feedback is created
 */
export async function handleMeetingFeedbackCreated(
  data: WebhookPayload["data"]
) {
  logger.info("Meeting feedback created", {
    agentRunId: data.agent_run_id,
    meetingId: data.meeting_id,
    actionId: data.action_id,
  });

  // Update the meetingFeedback record with agentRunId if provided
  if (data.agent_run_id && data.action_id) {
    try {
      await db
        .update(meetingFeedback)
        .set({
          agentRunId: data.agent_run_id,
        })
        .where(eq(meetingFeedback.id, data.action_id));

      logger.info("Updated meeting feedback with agent run ID", {
        feedbackId: data.action_id,
        agentRunId: data.agent_run_id,
      });
    } catch (error) {
      logger.error("Failed to update meeting feedback", {
        error: error instanceof Error ? error.message : "Unknown error",
        feedbackId: data.action_id,
      });
    }
  }

  // Update agentRun metadata
  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          meeting_feedbacks: [],
        })
        metadata.meeting_feedbacks?.push({
          feedback_id: data.action_id,
          meeting_id: data.entity_id,
          meeting_url: `${env.BETTER_AUTH_URL}/meetings/${data.entity_id}`,
          sentiment: data.sentiment,
          summary: data.summary,
          prospect_qualification: data.prospect_qualification,
          qualification_score: data.qualification_score,
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));
      }
    } catch (error) {
      logger.error(
        "Failed to update agent run metadata for meeting feedback",
        {
          error: error instanceof Error ? error.message : "Unknown error",
          agentRunId: data.agent_run_id,
        }
      );
    }
  }
}

/**
 * Handle meeting_analysis_updated event
 * Updates agentRun.metadata with field update information
 */
export async function handleMeetingAnalysisUpdated(
  data: WebhookPayload["data"]
) {
  logger.info("Meeting analysis updated", {
    agentRunId: data.agent_run_id,
    meetingId: data.meeting_id,
    metadata: data.metadata,
  });

  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          meeting_analysis_updates: [],
        })
        metadata.meeting_analysis_updates?.push({
          meeting_id: data.meeting_id,
          timestamp: data.timestamp,
          action_items_count: data.action_items_count,
          meeting_url: `${env.BETTER_AUTH_URL}/meetings/${data.entity_id}`,
          quality_score: data.quality_score,
          sentiment: data.sentiment,
          summary: data.summary,
          key_topics: data.key_topics ?? [],
          next_steps: data.next_steps,
          pain_points: data.pain_points ?? [],
          prospect_qualification: data.prospect_qualification,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with meeting analysis", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata for meeting analysis", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}

/**
 * Handle engagement_score_updated event
 * Updates agentRun.metadata with score update information
 */
export async function handleEngagementScoreUpdated(
  data: WebhookPayload["data"]
) {
  logger.info("Engagement score updated", {
    agentRunId: data.agent_run_id,
    entityType: data.entity_type,
    entityId: data.entity_id,
    metadata: data.metadata,
  });

  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          engagement_score_updates: [],
        })

        metadata.engagement_score_updates?.push({
          entity_type: data.entity_type,
          entity_id: data.entity_id,
          previous_score: data.previous_score,
          new_score: data.new_score,
          factors: data.factors ?? [],
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with engagement score", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error(
        "Failed to update agent run metadata for engagement score",
        {
          error: error instanceof Error ? error.message : "Unknown error",
          agentRunId: data.agent_run_id,
        }
      );
    }
  }
}

/**
 * Handle show_up_probability_updated event
 * Updates agentRun.metadata with probability update information
 */
export async function handleShowUpProbabilityUpdated(
  data: WebhookPayload["data"]
) {
  logger.info("Show up probability updated", {
    agentRunId: data.agent_run_id,
    meetingId: data.meeting_id,
    metadata: data.metadata,
  });

  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          show_up_probability_updates: [],
        })
        metadata.show_up_probability_updates?.push({
          meeting_id: data.meeting_id,
          previous_probability: data.previous_probability,
          probability: data.probability,
          factors: data.factors ?? [],
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with show up probability", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error(
        "Failed to update agent run metadata for show up probability",
        {
          error: error instanceof Error ? error.message : "Unknown error",
          agentRunId: data.agent_run_id,
        }
      );
    }
  }
}

/**
 * Handle account_synced event
 * Updates agentRun.metadata with sync information
 */
export async function handleAccountSynced(data: WebhookPayload["data"]) {
  logger.info("Account synced", {
    agentRunId: data.agent_run_id,
    proccessed: data.processed,
    failed: data.failed
  });

  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          account_syncs: [],
        })
        metadata.account_syncs?.push({
          processed: data.processed,
          failed: data.failed,
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with account sync", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata for account sync", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}

/**
 * Handle call_insight_created event
 * Updates callInsight.agentRunId when a call insight is created
 */
export async function handleCallInsightCreated(data: WebhookPayload["data"]) {
  logger.info("Call insight created", {
    agentRunId: data.agent_run_id,
    actionId: data.action_id,
    callId: data.call_id,
    qualityScore: data.quality_score,
  });

  // Update the callInsight record with agentRunId if provided
  if (data.agent_run_id && data.action_id) {
    try {
      await db
        .update(callInsight)
        .set({
          agentRunId: data.agent_run_id,
        })
        .where(eq(callInsight.id, data.action_id));

      logger.info("Updated call insight with agent run ID", {
        insightId: data.action_id,
        agentRunId: data.agent_run_id,
      });
    } catch (error) {
      logger.error("Failed to update call insight", {
        error: error instanceof Error ? error.message : "Unknown error",
        insightId: data.action_id,
      });
    }
  }

  // Update agentRun metadata
  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          call_insights: [],
        })
        metadata.call_insights?.push({
          insight_id: data.action_id,
          call_id: data.call_id,
          insight_type: data.insight_type,
          quality_score: data.quality_score,
          severity: data.severity,
          priority: data.priority,
          confidence: data.confidence,
          recommendations: data.recommendations,
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with call insight", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata for call insight", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}

/**
 * Handle prospect_synced event
 * Updates agentRun.metadata with sync information
 */
export async function handleProspectSynced(data: WebhookPayload["data"]) {
  logger.info("Prospect synced", {
    agentRunId: data.agent_run_id,
    processed: data.processed,
    failed: data.failed,
  });

  if (data.agent_run_id) {
    try {
      const existingRun = await db.query.agentRun.findFirst({
        where: eq(agentRun.id, data.agent_run_id),
      });

      if (existingRun) {
        const metadata = safeJsonParse<AgentRunMetadata>(existingRun.metadata, {
          prospect_syncs: [],
        })
        metadata.prospect_syncs?.push({
          processed: data.processed,
          failed: data.failed,
          timestamp: data.timestamp,
        });

        await db
          .update(agentRun)
          .set({
            metadata: JSON.stringify(metadata),
          })
          .where(eq(agentRun.id, data.agent_run_id));

        logger.info("Updated agent run metadata with prospect sync", {
          agentRunId: data.agent_run_id,
        });
      }
    } catch (error) {
      logger.error("Failed to update agent run metadata for prospect sync", {
        error: error instanceof Error ? error.message : "Unknown error",
        agentRunId: data.agent_run_id,
      });
    }
  }
}


