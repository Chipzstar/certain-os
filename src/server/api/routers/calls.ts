import { z } from "zod";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { call, callInsight, user } from "~/server/db/schema";
import { eq, and, inArray, desc, gte, lte, sql, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { syncCalls } from "~/lib/python-client";
import type { SalesforceData } from "~/server/types";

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
        callOutcome: z.enum(["meeting-scheduled", "follow-up-needed", "not-interested", "qualified"]).optional(),
        callPurpose: z.enum(["cold-call", "follow-up", "demo", "discovery"]).optional(),
        startDate: z.date().optional(), // Filter by start time range
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, direction, disposition, callOutcome, callPurpose, startDate, endDate, limit, offset } = input;

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        // Verify BDR is in manager's team
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
        
        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view calls for BDRs in your team",
          });
        }
        
        conditions.push(eq(call.bdrId, bdrId));
      } else {
        // Show all calls from managed teams
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
        
        if (managedBdrIds.length === 0) {
          return { calls: [], total: 0 };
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

      // Query calls
      const calls = await ctx.db
        .select()
        .from(call)
        .where(and(...conditions))
        .orderBy(desc(call.startTime))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [countResult] = await ctx.db
        .select({ count: sql<number>`count(*)` })
        .from(call)
        .where(and(...conditions));

      return {
        calls: calls.map((c) => ({
          ...c,
          keyTopics: c.keyTopics ? JSON.parse(c.keyTopics) as string[] : [] as string[],
          salesforceData: c.salesforceData ? JSON.parse(c.salesforceData) as SalesforceData | null : null,
        })),
        total: countResult?.count ?? 0,
      };
    }),

  /**
   * Get a single call by ID
   */
  getCallById: managerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const callRecord = await ctx.db
        .select()
        .from(call)
        .where(eq(call.id, input.id))
        .limit(1);

      if (callRecord.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Call not found",
        });
      }

      const c = callRecord[0]!;

      // Verify BDR is in manager's team
      const { getManagedTeamMemberIds } = await import("../helpers/team-context");
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(c.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view calls for BDRs in your team",
        });
      }

      return {
        ...c,
        keyTopics: c.keyTopics ? JSON.parse(c.keyTopics) as string[] : [],
        salesforceData: c.salesforceData ? JSON.parse(c.salesforceData) as SalesforceData | null : null,
      };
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

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view statistics for BDRs in your team",
          });
        }

        conditions.push(eq(call.bdrId, bdrId));
      } else {
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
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
          };
        }

        conditions.push(inArray(call.bdrId, managedBdrIds));
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(call.startTime, startDate));
      }
      if (endDate) {
        conditions.push(lte(call.startTime, endDate));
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
      
      const totalDuration = calls.reduce((sum, c) => sum + (c.duration ?? 0), 0);
      const avgDuration = totalCalls > 0 ? Math.round(totalDuration / totalCalls) : 0;
      const connectRate = totalCalls > 0 ? (connectedCalls.length / totalCalls) * 100 : 0;

      // Calculate talk/listen metrics
      const totalTalkTime = calls.reduce((sum, c) => sum + (c.talkTime ?? 0), 0);
      const totalListenTime = calls.reduce((sum, c) => sum + (c.listenTime ?? 0), 0);
      const avgTalkTime = totalCalls > 0 ? Math.round(totalTalkTime / totalCalls) : 0;
      const avgListenTime = totalCalls > 0 ? Math.round(totalListenTime / totalCalls) : 0;
      const talkToListenRatio = totalListenTime > 0 ? totalTalkTime / totalListenTime : 0;

      const stats = {
        totalCalls,
        inbound: inboundCalls.length,
        outbound: outboundCalls.length,
        connected: connectedCalls.length,
        voicemail: calls.filter((c) => c.disposition === "voicemail").length,
        noAnswer: calls.filter((c) => c.disposition === "no-answer").length,
        avgDuration,
        connectRate: Math.round(connectRate * 100) / 100, // Round to 2 decimal places
        byOutcome: {} as Record<string, number>,
        byPurpose: {} as Record<string, number>,
        bySentiment: {} as Record<string, number>,
        avgTalkTime,
        avgListenTime,
        talkToListenRatio: Math.round(talkToListenRatio * 100) / 100,
      };

      // Count by call outcome
      for (const c of calls) {
        if (c.callOutcome) {
          stats.byOutcome[c.callOutcome] = (stats.byOutcome[c.callOutcome] ?? 0) + 1;
        }
      }

      // Count by call purpose
      for (const c of calls) {
        if (c.callPurpose) {
          stats.byPurpose[c.callPurpose] = (stats.byPurpose[c.callPurpose] ?? 0) + 1;
        }
      }

      // Count by sentiment
      for (const c of calls) {
        if (c.sentiment) {
          stats.bySentiment[c.sentiment] = (stats.bySentiment[c.sentiment] ?? 0) + 1;
        }
      }

      return stats;
    }),

  /**
   * Trigger Salesforce/Salesloft call sync
   */
  triggerSync: managerProcedure
    .input(z.object({ bdrId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify BDR is in manager's team
      const { getManagedTeamMemberIds } = await import("../helpers/team-context");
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
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view call insights for BDRs in your team",
          });
        }

        conditions.push(eq(callInsight.bdrId, bdrId));
      } else {
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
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

