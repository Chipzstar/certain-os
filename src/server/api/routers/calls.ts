import { z } from "zod";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { call, callInsight, user, accountEntity, prospect } from "~/server/db/schema";
import { eq, and, inArray, desc, gte, lte, sql, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { syncCalls } from "~/lib/python-client";
import type { SalesforceData } from "~/server/types";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { logger } from "~/lib/logger";
import { calculatePercentageChange, safeJsonParse } from "~/lib/utils";
import { processSalesloftTranscript, type SalesloftRecordingTranscription } from "~/lib/transcript-processor";
import { getTeamSalesloftIntegration } from "~/lib/oauth/providers/salesloft";
import { decryptToken } from "~/server/crypto";
import type { SalesloftSpeaker } from "~/lib/transcript-processor";

/**
 * Calls tRPC Router
 * 
 * Queries call data from PostgreSQL (synced from Salesforce/Salesloft by Python backend).
 * All endpoints enforce team-based access control.
 */
export const callsRouter = createTRPCRouter({
  /**
   * Get calls for BDM's team with pagination and filtering
   */
  getCalls: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(), // Filter by specific BDR
        direction: z.enum(["inbound", "outbound"]).optional(),
        disposition: z.enum(["connected", "voicemail", "no-answer", "busy", "wrong-number"]).optional(),
        callOutcome: z.enum(["meeting-scheduled", "follow-up-needed", "not-interested", "qualified", "objection"]).optional(),
        callPurpose: z.enum(["cold-call", "follow-up", "demo", "discovery"]).optional(),
        startDate: z.date().optional(), // Filter by start time range
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId } } = ctx;
      const { bdrId, direction, disposition, callOutcome, callPurpose, startDate, endDate, limit, offset } = input;

      if (bdrId) {
        logger.info(`Getting calls for BDR: ${bdrId}`);
      }

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        // Verify BDR is in manager's team
        const managedBdrIds = await getManagedTeamMemberIds(userId);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view calls for BDRs in your team",
          });
        }

        conditions.push(eq(call.bdrId, bdrId));
      } else {
        // Show all calls from managed teams
        const managedBdrIds = await getManagedTeamMemberIds(userId);

        if (managedBdrIds.length === 0) {
          return [];
        }

        conditions.push(inArray(call.bdrId, managedBdrIds));
      }

      // Filter by direction
      if (direction) {
        conditions.push(eq(call.direction, direction));
      }

      // Filter by disposition
      if (disposition) {
        conditions.push(eq(call.disposition, disposition));
      }

      // Filter by call outcome
      if (callOutcome) {
        conditions.push(eq(call.callOutcome, callOutcome));
      }

      // Filter by call purpose
      if (callPurpose) {
        conditions.push(eq(call.callPurpose, callPurpose));
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(call.startTime, startDate));
      }
      if (endDate) {
        conditions.push(lte(call.startTime, endDate));
      }

      // Query calls with BDR, account, and prospect details
      const calls = await ctx.db
        .select({
          call: call,
          bdr: {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          },
          account: {
            id: accountEntity.id,
            name: accountEntity.name,
            domain: accountEntity.domain,
            industry: accountEntity.industry,
            imageUrl: accountEntity.imageUrl,
          },
          prospect: {
            id: prospect.id,
            name: prospect.name,
            email: prospect.email,
            title: prospect.title,
          },
        })
        .from(call)
        .leftJoin(user, eq(call.bdrId, user.id))
        .leftJoin(accountEntity, eq(call.accountId, accountEntity.id))
        .leftJoin(prospect, eq(call.prospectId, prospect.id))
        .where(and(...conditions))
        .orderBy(desc(call.startTime))
        .limit(limit)
        .offset(offset);

      return calls.filter(({ bdr }) => bdr).map(({ call: c, bdr, account, prospect: prospectData }) => ({
        ...c,
        bdr,
        account: account ?? undefined,
        prospect: prospectData ?? undefined,
        keyTopics: c.keyTopics ? JSON.parse(c.keyTopics) as string[] : [] as string[],
        salesforceData: c.salesforceData ? JSON.parse(c.salesforceData) as SalesforceData | null : null,
      }));
    }),

  /**
   * Get a single call by ID
   */
  getCallById: managerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [callRecord] = await ctx.db
        .select({
          call: call,
          bdr: {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          },
          account: {
            id: accountEntity.id,
            name: accountEntity.name,
            domain: accountEntity.domain,
            industry: accountEntity.industry,
            imageUrl: accountEntity.imageUrl,
          },
          prospect: {
            id: prospect.id,
            name: prospect.name,
            email: prospect.email,
            title: prospect.title,
          },
        })
        .from(call)
        .leftJoin(user, eq(call.bdrId, user.id))
        .leftJoin(accountEntity, eq(call.accountId, accountEntity.id))
        .leftJoin(prospect, eq(call.prospectId, prospect.id))
        .where(eq(call.id, input.id))
        .limit(1);

      if (!callRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Call not found",
        });
      }

      const c = callRecord.call;
      const bdr = callRecord.bdr;

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(c.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view calls for BDRs in your team",
        });
      }

      if (!bdr) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "BDR not found",
        });
      }

      return {
        ...c,
        bdr,
        account: callRecord.account,
        prospect: callRecord.prospect,
        keyTopics: c.keyTopics ? JSON.parse(c.keyTopics) as string[] : [],
        salesforceData: c.salesforceData ? JSON.parse(c.salesforceData) as SalesforceData | null : null,
      };
    }),

  /**
   * Get transcript data for a call
   */
  getTranscriptData: managerProcedure
    .input(z.object({ callId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { isAdmin } = ctx;
      const { callId } = input;

      const [callRecord] = await ctx.db
        .select()
        .from(call)
        .where(eq(call.id, callId))
        .limit(1);

      if (!callRecord?.transcriptUrl) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transcript URL not found",
        });
      }

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!isAdmin && !managedBdrIds.includes(callRecord.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view transcript data for calls in your team",
        });
      }

      // Fetch transcript data from Salesloft (server-side to avoid CORS)
      let response = await fetch(callRecord.transcriptUrl);

      // Check if URL has expired
      if (!response.ok) {
        const errorData = await response.text();
        logger.error("Failed to fetch transcript data", errorData);

        // Try to parse XML error response to detect ExpiredToken
        let expiredToken = false;
        if (typeof errorData === "string" && errorData.includes("<Code>ExpiredToken</Code>")) {
          expiredToken = true;
        }

        if (expiredToken) {
          logger.info("Transcript URL expired, attempting to refresh", { callId });

          // Parse transcript metadata to get transcript_id and conversation_id
          let transcriptId: string | null = null;

          if (callRecord.transcriptData) {
            try {
              const transcriptMetadata = JSON.parse(callRecord.transcriptData) as {
                transcript_id?: string;
                [key: string]: unknown;
              };
              transcriptId = transcriptMetadata.transcript_id ?? null;
            } catch (error) {
              logger.error("Failed to parse transcript metadata", { error, transcriptData: callRecord.transcriptData });
            }
          }

          if (!transcriptId) {
            logger.error("Missing transcript_id metadata", {
              transcriptId,
              transcriptData: callRecord.transcriptData,
            });
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Cannot refresh transcript: missing transcript_id or conversation_id",
            });
          }

          // Get team's Salesloft integration credentials
          const integration = await getTeamSalesloftIntegration(callRecord.teamId);
          if (!integration) {
            logger.error("No Salesloft integration found for team", { teamId: callRecord.teamId });
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Salesloft integration not found for team",
            });
          }

          // Decrypt access token
          const accessToken = decryptToken(integration.encryptedAccessToken);

          // Call Salesloft API to get fresh transcript URL
          // GET /v2/conversations/{conversation_id}/transcriptions/{transcript_id}/artifact
          const artifactUrl = `https://api.salesloft.com/v2/transcriptions/${transcriptId}/artifact`;
          logger.info("Fetching fresh transcript URL from Salesloft API", {
            artifactUrl,
            transcriptId,
          });

          const artifactResponse = await fetch(artifactUrl, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });

          if (!artifactResponse.ok) {
            const errorText = await artifactResponse.text();
            logger.error("Failed to fetch transcript artifact from Salesloft", {
              status: artifactResponse.status,
              statusText: artifactResponse.statusText,
              error: errorText,
            });
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to refresh transcript URL from Salesloft",
            });
          }

          const artifactData = (await artifactResponse.json()) as {
            data: {
              id: string;
              url: string;
              content_type: string;
              language_code: string;
              created_at: string;
              updated_at: string;
              conversation: {
                id: string;
                _href: string;
              };
            };
          };

          const freshTranscriptUrl = artifactData.data.url;
          logger.info("Received fresh transcript URL, updating call record", {
            callId,
            freshTranscriptUrl,
          });

          // Update call record with fresh transcript URL
          await ctx.db
            .update(call)
            .set({
              transcriptUrl: freshTranscriptUrl,
            })
            .where(eq(call.id, callId));

          // Fetch transcript using the fresh URL
          response = await fetch(freshTranscriptUrl);
          if (!response.ok) {
            const errorText = await response.text();
            logger.error("Failed to fetch transcript with fresh URL", {
              status: response.status,
              statusText: response.statusText,
              error: errorText,
            });
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to fetch transcript data with refreshed URL",
            });
          }
        } else {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to fetch transcript data",
          });
        }
      }

      const rawTranscript = await response.json() as SalesloftRecordingTranscription;
      let speakerLookup: Record<string, SalesloftSpeaker> | undefined;

      if (callRecord.speakers) {
        try {
          const parsedSpeakers = safeJsonParse<SalesloftSpeaker[]>(callRecord.speakers, []);
          if (Array.isArray(parsedSpeakers) && parsedSpeakers.length > 0) {
            speakerLookup = parsedSpeakers.reduce<Record<string, SalesloftSpeaker>>((acc, speaker) => {
              if (speaker.id) {
                acc[speaker.id] = speaker;
              }
              return acc;
            }, {});
          }
        } catch (error) {
          logger.error("Failed to parse speakers JSON for call transcript", {
            error,
            callId,
            speakersPayload: callRecord.speakers,
          });
        }
      }
      // Process Salesloft transcript format (RecordingTranscription schema)
      const processed = processSalesloftTranscript(rawTranscript, speakerLookup);
      return processed;
    }),

  /**
   * Get call statistics for BDM's team
   */
  getCallStats: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, startDate, endDate } = input;

      // Helper function to calculate stats for a given date range
      const calculateStats = async (start?: Date, end?: Date) => {
        const conditions = [];

        // Filter by BDR in managed teams
        if (bdrId) {
          const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

          if (!managedBdrIds.includes(bdrId)) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "You can only view statistics for BDRs in your team",
            });
          }

          conditions.push(eq(call.bdrId, bdrId));
        } else {
          const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

          if (managedBdrIds.length === 0) {
            return {
              totalCalls: 0,
              inbound: 0,
              outbound: 0,
              connected: 0,
              voicemail: 0,
              noAnswer: 0,
              avgDuration: 0,
              connectRate: 0,
              byOutcome: {},
              byPurpose: {},
              bySentiment: {},
              avgTalkTime: 0,
              avgListenTime: 0,
              talkToListenRatio: 0,
              callToMeetingRate: 0,
              qualityScore: 0,
              followUpEffectiveness: 0,
            };
          }

          conditions.push(inArray(call.bdrId, managedBdrIds));
        }

        // Filter by date range
        if (start) {
          conditions.push(gte(call.startTime, start));
        }
        if (end) {
          conditions.push(lte(call.startTime, end));
        }

        // Get all calls matching criteria
        const calls = await ctx.db
          .select()
          .from(call)
          .where(and(...conditions));

        // Calculate statistics
        const totalCalls = calls.length;
        const inboundCalls = calls.filter((c) => c.direction === "inbound");
        const outboundCalls = calls.filter((c) => c.direction === "outbound");
        const connectedCalls = calls.filter((c) => c.disposition === "connected");
        // Call-to-Connection Rate: percentage of outbound calls that successfully connect
        const connectedOutboundCalls = calls.filter((c) => c.direction === "outbound" && c.disposition === "connected");
        const connectRate = outboundCalls.length > 0 ? (connectedOutboundCalls.length / outboundCalls.length) * 100 : 0;

        const totalDuration = calls.reduce((sum, c) => sum + (c.duration ?? 0), 0);
        const avgDuration = totalCalls > 0 ? Math.round(totalDuration / totalCalls) : 0;

        // Calculate talk/listen metrics
        const totalTalkTime = calls.reduce((sum, c) => sum + (c.talkTime ?? 0), 0);
        const totalListenTime = calls.reduce((sum, c) => sum + (c.listenTime ?? 0), 0);
        const avgTalkTime = totalCalls > 0 ? Math.round(totalTalkTime / totalCalls) : 0;
        const avgListenTime = totalCalls > 0 ? Math.round(totalListenTime / totalCalls) : 0;
        const talkToListenRatio = totalListenTime > 0 ? totalTalkTime / totalListenTime : 0;

        const byOutcome: Record<string, number> = {};
        const byPurpose: Record<string, number> = {};
        const bySentiment: Record<string, number> = {};

        // Count by call outcome
        for (const c of calls) {
          if (c.callOutcome) {
            byOutcome[c.callOutcome] = (byOutcome[c.callOutcome] ?? 0) + 1;
          }
        }

        // Count by call purpose
        for (const c of calls) {
          if (c.callPurpose) {
            byPurpose[c.callPurpose] = (byPurpose[c.callPurpose] ?? 0) + 1;
          }
        }

        // Count by sentiment
        for (const c of calls) {
          if (c.sentiment) {
            bySentiment[c.sentiment] = (bySentiment[c.sentiment] ?? 0) + 1;
          }
        }

        // Calculate derived metrics (similar to CallsKPISection)
        const meetingsBooked = byOutcome["meeting-scheduled"] ?? 0;
        const callToMeetingRate = connectedCalls.length > 0
          ? (meetingsBooked / connectedCalls.length) * 100
          : 0;

        const qualifiedCalls = byOutcome.qualified ?? 0;
        const qualityScore = totalCalls > 0
          ? (qualifiedCalls / totalCalls) * 100
          : 0;

        const followUpCalls = byPurpose["follow-up"] ?? 0;
        const followUpSuccess = byOutcome["meeting-scheduled"] ?? 0;
        const followUpEffectiveness = followUpCalls > 0
          ? (followUpSuccess / followUpCalls) * 100
          : 0;

        return {
          totalCalls,
          inbound: inboundCalls.length,
          outbound: outboundCalls.length,
          connected: connectedCalls.length,
          voicemail: calls.filter((c) => c.disposition === "voicemail").length,
          noAnswer: calls.filter((c) => c.disposition === "no-answer").length,
          avgDuration,
          connectRate: Math.round(connectRate * 100) / 100,
          byOutcome,
          byPurpose,
          bySentiment,
          avgTalkTime,
          avgListenTime,
          talkToListenRatio: Math.round(talkToListenRatio * 100) / 100,
          callToMeetingRate: Math.round(callToMeetingRate * 100) / 100,
          qualityScore: Math.round(qualityScore * 100) / 100,
          followUpEffectiveness: Math.round(followUpEffectiveness * 100) / 100,
        };
      };

      // Calculate current period stats
      const currentStats = await calculateStats(startDate, endDate);

      // Calculate previous period stats if date range is provided
      let changes = undefined;
      if (startDate && endDate) {
        const periodDuration = endDate.getTime() - startDate.getTime();
        const prevStartDate = new Date(startDate.getTime() - periodDuration);
        const prevEndDate = new Date(startDate.getTime());

        const previousStats = await calculateStats(prevStartDate, prevEndDate);

        // Calculate percentage changes for all metrics
        changes = {
          connectRate: calculatePercentageChange(previousStats.connectRate, currentStats.connectRate),
          callToMeetingRate: calculatePercentageChange(previousStats.callToMeetingRate, currentStats.callToMeetingRate),
          qualityScore: calculatePercentageChange(previousStats.qualityScore, currentStats.qualityScore),
          followUpEffectiveness: calculatePercentageChange(previousStats.followUpEffectiveness, currentStats.followUpEffectiveness),
        };
      }

      return {
        ...currentStats,
        changes,
      };
    }),

  /**
   * Trigger Salesforce/Salesloft call sync
   */
  triggerSync: managerProcedure
    .input(z.object({ bdrId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(input.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only trigger sync for BDRs in your team",
        });
      }

      // Call Python backend to trigger sync
      try {
        const result = await syncCalls(input.bdrId);
        return {
          success: true,
          agentRunId: result.agent_run_id,
          message: result.message,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to trigger sync: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }),

  /**
   * Get call insights for BDM's team
   */
  getCallInsights: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(),
        priority: z.enum(["low", "medium", "high", "best-practice"]).optional(),
        insightType: z.enum([
          "low_question_count",
          "missing_follow_up",
          "high_talk_ratio",
          "poor_objection_handling",
          "best_practice",
          "call_quality_low",
          "discovery_gap",
          "next_steps_unclear"
        ]).optional(),
        includeDissmissed: z.boolean().default(false),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, priority, insightType, includeDissmissed, limit, offset } = input;

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view call insights for BDRs in your team",
          });
        }

        conditions.push(eq(callInsight.bdrId, bdrId));
      } else {
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (managedBdrIds.length === 0) {
          return { insights: [], total: 0 };
        }

        conditions.push(inArray(callInsight.bdrId, managedBdrIds));
      }

      // Filter by priority
      if (priority) {
        conditions.push(eq(callInsight.priority, priority));
      }

      // Filter by insight type
      if (insightType) {
        conditions.push(eq(callInsight.insightType, insightType));
      }

      // Filter dismissed insights
      if (!includeDissmissed) {
        conditions.push(isNull(callInsight.dismissedAt));
      }

      // Query insights with related call and user data
      const insights = await ctx.db
        .select({
          insight: callInsight,
          call: call,
          bdr: {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          },
        })
        .from(callInsight)
        .leftJoin(call, eq(callInsight.callId, call.id))
        .leftJoin(user, eq(callInsight.bdrId, user.id))
        .where(and(...conditions))
        .orderBy(desc(callInsight.createdAt))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [countResult] = await ctx.db
        .select({ count: sql<number>`count(*)` })
        .from(callInsight)
        .where(and(...conditions));

      return {
        insights: insights.map((row) => ({
          ...row.insight,
          analysisData: row.insight.analysisData ? JSON.parse(row.insight.analysisData) as Array<{
            type: "critical" | "positive" | "warning";
            title: string;
            description: string;
          }> : [],
          recommendations: row.insight.recommendations ? JSON.parse(row.insight.recommendations) as string[] : [],
          metadata: row.insight.metadata ? JSON.parse(row.insight.metadata) as Record<string, unknown> : null,
          call: row.call ? {
            ...row.call,
            keyTopics: row.call.keyTopics ? JSON.parse(row.call.keyTopics) as string[] : [],
            salesforceData: row.call.salesforceData ? JSON.parse(row.call.salesforceData) as SalesforceData | null : null,
          } : null,
          bdr: row.bdr,
        })),
        total: countResult?.count ?? 0,
      };
    }),
});

