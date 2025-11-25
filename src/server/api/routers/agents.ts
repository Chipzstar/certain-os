import { z } from "zod";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { 
  agentRun, 
  salesforceNote, 
  crmAction, 
  slackMessage, 
  emailInsight, 
  callInsight, 
  meetingFeedback,
  user 
} from "~/server/db/schema";
import { eq, and, inArray, desc, gte, lte, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { logger } from "~/lib/logger";

/**
 * Agents tRPC Router
 * 
 * Manages agent run history and linked actions for visualization and monitoring.
 * All endpoints enforce manager-level access control.
 */
export const agentsRouter = createTRPCRouter({
  /**
   * Get agent runs with pagination and filtering
   */
  getAgentRuns: managerProcedure
    .input(
      z.object({
        teamId: z.string().optional(),
        agentType: z.enum(["gmail_monitor", "calendar_sync", "salesforce_sync", "slack_bot"]).optional(),
        status: z.enum(["running", "completed", "failed", "partial"]).optional(),
        scope: z.enum(["bdr", "team", "company"]).optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId }, managedTeamIds } = ctx;
      const { teamId, agentType, status, scope, startDate, endDate, limit, offset } = input;

      logger.info(`Getting agent runs for manager: ${userId}`);

      // Build where conditions
      const conditions = [];

      // Filter by team - ensure manager has access
      if (teamId) {
        if (!managedTeamIds.includes(teamId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view agent runs for teams you manage",
          });
        }
      }

      // Get all BDRs in managed teams for filtering
      const managedBdrIds = await getManagedTeamMemberIds(userId);
      
      if (managedBdrIds.length === 0) {
        return { runs: [], total: 0 };
      }

      // Filter by scope - only show runs for BDRs in managed teams when scope is 'bdr'
      if (scope === "bdr") {
        conditions.push(inArray(agentRun.scopeId, managedBdrIds));
      } else if (scope === "team" && teamId) {
        conditions.push(eq(agentRun.scopeId, teamId));
      } else if (scope) {
        conditions.push(eq(agentRun.scope, scope));
      }

      // Filter by agent type
      if (agentType) {
        conditions.push(eq(agentRun.agentType, agentType));
      }

      // Filter by status
      if (status) {
        conditions.push(eq(agentRun.status, status));
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(agentRun.startedAt, startDate));
      }
      if (endDate) {
        conditions.push(lte(agentRun.startedAt, endDate));
      }

      // Query agent runs with user information
      const [runs, totalResult] = await Promise.all([
        ctx.db
          .select({
            id: agentRun.id,
            agentType: agentRun.agentType,
            scope: agentRun.scope,
            scopeId: agentRun.scopeId,
            status: agentRun.status,
            startedAt: agentRun.startedAt,
            completedAt: agentRun.completedAt,
            itemsProcessed: agentRun.itemsProcessed,
            itemsFailed: agentRun.itemsFailed,
            errorMessage: agentRun.errorMessage,
            createdAt: agentRun.createdAt,
            // Join with user for BDR scope runs
            scopeUserName: user.name,
            scopeUserEmail: user.email,
          })
          .from(agentRun)
          .leftJoin(user, eq(agentRun.scopeId, user.id))
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(agentRun.startedAt))
          .limit(limit)
          .offset(offset),
        ctx.db
          .select({ count: sql<number>`cast(count(*) as integer)` })
          .from(agentRun)
          .where(conditions.length > 0 ? and(...conditions) : undefined),
      ]);

      const total = totalResult[0]?.count ?? 0;

      return {
        runs: runs.map(run => ({
          ...run,
          duration: run.completedAt && run.startedAt 
            ? Math.floor((run.completedAt.getTime() - run.startedAt.getTime()) / 1000)
            : null,
        })),
        total,
      };
    }),

  /**
   * Get detailed information for a specific agent run
   */
  getAgentRunDetails: managerProcedure
    .input(
      z.object({
        runId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId }, managedTeamIds } = ctx;
      const { runId } = input;

      // Query the agent run
      const run = await ctx.db.query.agentRun.findFirst({
        where: eq(agentRun.id, runId),
      });

      if (!run) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Agent run not found",
        });
      }

      // Verify access - check if run is related to managed teams
      if (run.scope === "bdr") {
        const managedBdrIds = await getManagedTeamMemberIds(userId);
        if (!run.scopeId || !managedBdrIds.includes(run.scopeId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view agent runs for BDRs in your team",
          });
        }
      } else if (run.scope === "team") {
        if (!run.scopeId || !managedTeamIds.includes(run.scopeId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view agent runs for teams you manage",
          });
        }
      }

      // Get user info if scope is BDR
      let scopeUser = null;
      if (run.scope === "bdr" && run.scopeId) {
        scopeUser = await ctx.db.query.user.findFirst({
          where: eq(user.id, run.scopeId),
          columns: {
            id: true,
            name: true,
            email: true,
          },
        });
      }

      const duration = run.completedAt && run.startedAt 
        ? Math.floor((run.completedAt.getTime() - run.startedAt.getTime()) / 1000)
        : null;

      return {
        ...run,
        duration,
        scopeUser,
      };
    }),

  /**
   * Get linked actions created during an agent run
   */
  getLinkedActions: managerProcedure
    .input(
      z.object({
        runId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId } } = ctx;
      const { runId } = input;

      // Get the agent run to verify access and get time range
      const run = await ctx.db.query.agentRun.findFirst({
        where: eq(agentRun.id, runId),
      });

      if (!run) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Agent run not found",
        });
      }

      // Verify access
      const managedBdrIds = await getManagedTeamMemberIds(userId);

      // Define time window (±5 minutes around agent run)
      const startWindow = new Date(run.startedAt.getTime() - 5 * 60 * 1000);
      const endWindow = run.completedAt 
        ? new Date(run.completedAt.getTime() + 5 * 60 * 1000)
        : new Date(Date.now() + 5 * 60 * 1000);

      // Query all linked action types in parallel
      const [
        salesforceNotes,
        crmActions,
        slackMessages,
        emailInsights,
        callInsights,
        meetingFeedbacks,
      ] = await Promise.all([
        // Salesforce Notes
        ctx.db
          .select()
          .from(salesforceNote)
          .where(
            and(
              inArray(salesforceNote.bdrId, managedBdrIds),
              gte(salesforceNote.createdAt, startWindow),
              lte(salesforceNote.createdAt, endWindow)
            )
          )
          .orderBy(desc(salesforceNote.createdAt)),
        
        // CRM Actions
        ctx.db
          .select()
          .from(crmAction)
          .where(
            and(
              inArray(crmAction.bdrId, managedBdrIds),
              gte(crmAction.createdAt, startWindow),
              lte(crmAction.createdAt, endWindow)
            )
          )
          .orderBy(desc(crmAction.createdAt)),
        
        // Slack Messages
        ctx.db
          .select()
          .from(slackMessage)
          .where(
            and(
              inArray(slackMessage.sentToBdrId, managedBdrIds),
              gte(slackMessage.createdAt, startWindow),
              lte(slackMessage.createdAt, endWindow)
            )
          )
          .orderBy(desc(slackMessage.createdAt)),
        
        // Email Insights
        ctx.db
          .select()
          .from(emailInsight)
          .where(
            and(
              inArray(emailInsight.bdrId, managedBdrIds),
              gte(emailInsight.createdAt, startWindow),
              lte(emailInsight.createdAt, endWindow)
            )
          )
          .orderBy(desc(emailInsight.createdAt)),
        
        // Call Insights
        ctx.db
          .select()
          .from(callInsight)
          .where(
            and(
              inArray(callInsight.bdrId, managedBdrIds),
              gte(callInsight.createdAt, startWindow),
              lte(callInsight.createdAt, endWindow)
            )
          )
          .orderBy(desc(callInsight.createdAt)),
        
        // Meeting Feedbacks
        ctx.db
          .select()
          .from(meetingFeedback)
          .where(
            and(
              inArray(meetingFeedback.bdrId, managedBdrIds),
              gte(meetingFeedback.createdAt, startWindow),
              lte(meetingFeedback.createdAt, endWindow)
            )
          )
          .orderBy(desc(meetingFeedback.createdAt)),
      ]);

      return {
        salesforceNotes,
        crmActions,
        slackMessages,
        emailInsights,
        callInsights,
        meetingFeedbacks,
        timeWindow: {
          start: startWindow,
          end: endWindow,
        },
      };
    }),

  /**
   * Trigger manual re-execution of an agent
   */
  rerunAgent: managerProcedure
    .input(
      z.object({
        agentType: z.enum(["gmail_monitor", "calendar_sync", "salesforce_sync", "slack_bot"]),
        scope: z.enum(["bdr", "team", "company"]),
        scopeId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, managedTeamIds } = ctx;
      const { agentType, scope, scopeId } = input;

      logger.info(`Manager ${userId} triggering agent: ${agentType} for ${scope}:${scopeId}`);

      // Verify manager has access to the scope
      if (scope === "bdr") {
        const managedBdrIds = await getManagedTeamMemberIds(userId);
        if (!managedBdrIds.includes(scopeId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only trigger agents for BDRs in your team",
          });
        }
      } else if (scope === "team") {
        if (!managedTeamIds.includes(scopeId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only trigger agents for teams you manage",
          });
        }
      }

      // Call Python backend to trigger the agent
      const pythonBackendUrl = process.env.PYTHON_BACKEND_URL ?? "http://localhost:8001";
      
      try {
        const response = await fetch(`${pythonBackendUrl}/api/agents/trigger`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.PYTHON_API_KEY ?? ""}`,
          },
          body: JSON.stringify({
            agent_type: agentType,
            scope,
            scope_id: scopeId,
            triggered_by: userId,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          logger.error(`Failed to trigger agent: ${errorText}`);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to trigger agent run",
          });
        }

        const result = await response.json() as { run_id: string; status: string };

        return {
          runId: result.run_id,
          status: result.status,
          message: "Agent triggered successfully",
        };
      } catch (error) {
        logger.error("Error triggering agent:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to trigger agent run",
        });
      }
    }),

  /**
   * Get agent run statistics for KPIs
   */
  getAgentStats: managerProcedure
    .input(
      z.object({
        days: z.number().min(1).max(90).default(7),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId } } = ctx;
      const { days } = input;

      const managedBdrIds = await getManagedTeamMemberIds(userId);

      if (managedBdrIds.length === 0) {
        return {
          totalRuns: 0,
          successRate: 0,
          runningAgents: 0,
          avgProcessingTime: 0,
          runsByType: {},
          runsByStatus: {},
        };
      }

      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      // Get runs in the time period for managed BDRs
      const runs = await ctx.db
        .select()
        .from(agentRun)
        .where(
          and(
            gte(agentRun.startedAt, startDate),
            // Filter to BDR scope runs in managed teams, or team/company runs
            sql`(${agentRun.scope} = 'bdr' AND ${agentRun.scopeId} IN ${sql.raw(`(${managedBdrIds.map(id => `'${id}'`).join(',')})`)} OR ${agentRun.scope} IN ('team', 'company'))`
          )
        );

      const totalRuns = runs.length;
      const successfulRuns = runs.filter(r => r.status === "completed").length;
      const successRate = totalRuns > 0 ? (successfulRuns / totalRuns) * 100 : 0;
      const runningAgents = runs.filter(r => r.status === "running").length;

      // Calculate average processing time
      const completedRuns = runs.filter(r => r.status === "completed" && r.completedAt);
      const avgProcessingTime = completedRuns.length > 0
        ? completedRuns.reduce((sum, r) => {
            const duration = r.completedAt && r.startedAt
              ? (r.completedAt.getTime() - r.startedAt.getTime()) / 1000
              : 0;
            return sum + duration;
          }, 0) / completedRuns.length
        : 0;

      // Count by type
      const runsByType = runs.reduce((acc, r) => {
        acc[r.agentType] = (acc[r.agentType] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Count by status
      const runsByStatus = runs.reduce((acc, r) => {
        acc[r.status] = (acc[r.status] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        totalRuns,
        successRate: Math.round(successRate * 10) / 10,
        runningAgents,
        avgProcessingTime: Math.round(avgProcessingTime),
        runsByType,
        runsByStatus,
      };
    }),
});

