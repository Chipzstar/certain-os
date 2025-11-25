import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, gte, ilike, inArray, lte, or, sql } from "drizzle-orm";
import { z } from "zod";
import { logger } from "~/lib/logger";
import {
  accountEntity,
  agentRun,
  callInsight,
  crmAction,
  emailInsight,
  meetingFeedback,
  prospect,
  salesforceNote,
  slackMessage,
  user
} from "~/server/db/schema";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { env } from "~/env";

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
        agentType: z.enum(["email_sync", "meeting_sync", "call_sync", "salesforce_sync", "slack_bot"]).optional(),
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
          .select({ count: count() })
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
        agentType: z.enum(["email_sync", "meeting_sync", "call_sync", "salesforce_sync", "slack_bot"]),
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
      const pythonBackendUrl = env.PYTHON_BACKEND_URL ?? "http://localhost:8001";
      
      try {
        const response = await fetch(`${pythonBackendUrl}/api/agents/trigger`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.PYTHON_BACKEND_API_KEY ?? ""}`,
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

      // Get Salesforce notes in the time period
      const sfNotes = await ctx.db
        .select({ id: salesforceNote.id })
        .from(salesforceNote)
        .where(
          and(
            gte(salesforceNote.createdAt, startDate),
            inArray(salesforceNote.bdrId, managedBdrIds)
          )
        );

      // Get CRM actions in the time period (only taskCreated or stageUpdated, not just noteCreated)
      const crmActions = await ctx.db
        .select({ id: crmAction.id })
        .from(crmAction)
        .where(
          and(
            gte(crmAction.triggerDate, startDate),
            inArray(crmAction.bdrId, managedBdrIds),
            or(
              eq(crmAction.taskCreated, true),
              eq(crmAction.stageUpdated, true),
            )
          )
        );

      // Get Slack messages in the time period
      const slackMessages = await ctx.db
        .select({ id: slackMessage.id })
        .from(slackMessage)
        .where(
          and(
            gte(slackMessage.sentAt, startDate),
            inArray(slackMessage.sentToBdrId, managedBdrIds)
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

      // Count by type - include agent runs, salesforce_sync (notes + crm actions), and slack_bot
      const runsByType = runs.reduce((acc, r) => {
        acc[r.agentType] = (acc[r.agentType] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Add salesforce_sync (salesforce notes + crm actions)
      const salesforceSyncCount = sfNotes.length + crmActions.length;
      if (salesforceSyncCount > 0) {
        const salesforceSyncKey = "salesforce_sync";
        runsByType[salesforceSyncKey] = (runsByType[salesforceSyncKey] ?? 0) + salesforceSyncCount;
      }

      // Add slack_bot messages
      if (slackMessages.length > 0) {
        const slackBotKey = "slack_bot";
        runsByType[slackBotKey] = (runsByType[slackBotKey] ?? 0) + slackMessages.length;
      }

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

  /**
   * Get unified actions (agent runs + salesforce notes + crm actions + slack messages)
   * Returns all actions in a single list with type discrimination
   */
  getUnifiedActions: managerProcedure
    .input(
      z.object({
        actionType: z.enum(["agent_run", "salesforce_note", "crm_action", "slack_message", "all"]).default("all"),
        status: z.enum(["running", "completed", "failed", "partial"]).optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        search: z.string().optional(),
        limit: z.number().min(1).max(100).default(10),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { user: { id: userId } } = ctx;
      const { actionType, status, startDate, endDate, search, limit, offset } = input;

      logger.info(`Getting unified actions for manager: ${userId}`);

      // Get all BDRs in managed teams
      const managedBdrIds = await getManagedTeamMemberIds(userId);
      
      if (managedBdrIds.length === 0) {
        return { actions: [], total: 0 };
      }

      interface UnifiedAction {
        id: string;
        type: "agent_run" | "salesforce_note" | "crm_action" | "slack_message";
        timestamp: Date;
        bdrId: string | null;
        bdrName: string | null;
        bdrEmail: string | null;
        title: string;
        description: string | null;
        status: string | null;
        metadata: Record<string, unknown>;
      }

      const actions: UnifiedAction[] = [];

      // Fetch agent runs
      if (actionType === "all" || actionType === "agent_run") {
        const agentRunConditions = [inArray(agentRun.scopeId, managedBdrIds)];
        if (startDate) agentRunConditions.push(gte(agentRun.startedAt, startDate));
        if (endDate) agentRunConditions.push(lte(agentRun.startedAt, endDate));
        // Filter by status (only applies to agent runs)
        if (status) {
          agentRunConditions.push(eq(agentRun.status, status));
        }
        // For agent runs, search by agentType or scope (title is constructed as `${agentType} - ${scope}`)
        if (search) {
          const searchPattern = `%${search}%`;
          agentRunConditions.push(
            sql`(CAST(${agentRun.agentType} AS TEXT) ILIKE ${searchPattern} OR CAST(${agentRun.scope} AS TEXT) ILIKE ${searchPattern})`
          );
        }

        const runs = await ctx.db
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
            userName: user.name,
            userEmail: user.email,
          })
          .from(agentRun)
          .leftJoin(user, eq(agentRun.scopeId, user.id))
          .where(and(...agentRunConditions))
          .orderBy(desc(agentRun.startedAt))
          .limit(1000); // Fetch more to allow proper sorting across all types

        runs.forEach((run) => {
          const duration = run.completedAt
            ? Math.floor((run.completedAt.getTime() - run.startedAt.getTime()) / 1000)
            : null;

          actions.push({
            id: run.id,
            type: "agent_run",
            timestamp: run.startedAt,
            bdrId: run.scopeId,
            bdrName: run.userName,
            bdrEmail: run.userEmail,
            title: `${run.agentType} - ${run.scope}`,
            description: `Processed ${run.itemsProcessed} items${run.itemsFailed > 0 ? `, ${run.itemsFailed} failed` : ""}`,
            status: run.status,
            metadata: {
              agentType: run.agentType,
              scope: run.scope,
              itemsProcessed: run.itemsProcessed,
              itemsFailed: run.itemsFailed,
              duration,
            },
          });
        });
      }

      // Fetch Salesforce notes
      if (actionType === "all" || actionType === "salesforce_note") {
        const sfNoteConditions = [inArray(salesforceNote.bdrId, managedBdrIds)];
        if (startDate) sfNoteConditions.push(gte(salesforceNote.createdAt, startDate));
        if (endDate) sfNoteConditions.push(lte(salesforceNote.createdAt, endDate));
        if (search) {
          sfNoteConditions.push(ilike(salesforceNote.title, `%${search}%`));
        }

        const notes = await ctx.db
          .select({
            id: salesforceNote.id,
            bdrId: salesforceNote.bdrId,
            title: salesforceNote.title,
            noteType: salesforceNote.noteType,
            noteLevel: salesforceNote.noteLevel,
            status: salesforceNote.status,
            createdAt: salesforceNote.createdAt,
            userName: user.name,
            userEmail: user.email,
            content: salesforceNote.content,
            account: {
              id: accountEntity.id,
              name: accountEntity.name,
              domain: accountEntity.domain,
            },
            prospect: {
              id: prospect.id,
              name: prospect.name,
              email: prospect.email,
            }
          })
          .from(salesforceNote)
          .leftJoin(user, eq(salesforceNote.bdrId, user.id))
          .leftJoin(accountEntity, eq(salesforceNote.accountId, accountEntity.id))
          .leftJoin(prospect, eq(salesforceNote.prospectId, prospect.id))
          .where(and(...sfNoteConditions))
          .orderBy(desc(salesforceNote.createdAt))
          .limit(1000); // Fetch more to allow proper sorting across all types

        notes.forEach((note) => {
          actions.push({
            id: note.id,
            type: "salesforce_note",
            timestamp: note.createdAt,
            bdrId: note.bdrId,
            bdrName: note.userName,
            bdrEmail: note.userEmail,
            title: note.title,
            description: `${note.noteType} note`,
            status: note.status,
            metadata: {
              noteType: note.noteType,
              noteLevel: note.noteLevel,
              content: note.content,
              account: note.account?.name,
              prospect: note.prospect?.email,
            },
          });
        });
      }

      // Fetch CRM actions
      if (actionType === "all" || actionType === "crm_action") {
        const crmConditions = [
          inArray(crmAction.bdrId, managedBdrIds),
          // Only include actions where taskCreated is TRUE or stageUpdated is TRUE
          // Exclude actions where only noteCreated is TRUE (handled by salesforce notes)
          or(
            eq(crmAction.taskCreated, true),
            eq(crmAction.stageUpdated, true),
          ),
        ];
        if (startDate) crmConditions.push(gte(crmAction.triggerDate, startDate));
        if (endDate) crmConditions.push(lte(crmAction.triggerDate, endDate));
        if (search) {
          crmConditions.push(
            or(
              ilike(crmAction.taskSubject, `%${search}%`),
              ilike(crmAction.contactName, `%${search}%`)
            )
          );
        }

        const crmActions = await ctx.db
          .select({
            id: crmAction.id,
            bdrId: crmAction.bdrId,
            triggerType: crmAction.triggerType,
            triggerDate: crmAction.triggerDate,
            contactName: crmAction.contactName,
            taskCreated: crmAction.taskCreated,
            taskSubject: crmAction.taskSubject,
            noteCreated: crmAction.noteCreated,
            stageUpdated: crmAction.stageUpdated,
            newStage: crmAction.newStage,
            userName: user.name,
            userEmail: user.email,
          })
          .from(crmAction)
          .leftJoin(user, eq(crmAction.bdrId, user.id))
          .where(and(...crmConditions))
          .orderBy(desc(crmAction.triggerDate))
          .limit(1000); // Fetch more to allow proper sorting across all types

        crmActions.forEach((action) => {
          const actionTypes = [];
          if (action.taskCreated) actionTypes.push("task");
          if (action.stageUpdated) actionTypes.push("stage update");

          actions.push({
            id: action.id,
            type: "crm_action",
            timestamp: action.triggerDate,
            bdrId: action.bdrId,
            bdrName: action.userName,
            bdrEmail: action.userEmail,
            title: action.taskSubject ?? `CRM Action - ${action.contactName ?? "Unknown"}`,
            description: actionTypes.join(", "),
            status: actionTypes.length > 0 ? "completed" : null,
            metadata: {
              triggerType: action.triggerType,
              taskCreated: action.taskCreated,
              stageUpdated: action.stageUpdated,
              ...(action.stageUpdated && { newStage: action.newStage }),
            },
          });
        });
      }

      // Fetch Slack messages
      if (actionType === "all" || actionType === "slack_message") {
        const slackConditions = [inArray(slackMessage.sentToBdrId, managedBdrIds)];
        if (startDate) slackConditions.push(gte(slackMessage.sentAt, startDate));
        if (endDate) slackConditions.push(lte(slackMessage.sentAt, endDate));
        if (search) {
          // Search in title field (if null, title defaults to "Slack Message" in the application)
          slackConditions.push(ilike(slackMessage.title, `%${search}%`));
        }

        const messages = await ctx.db
          .select({
            id: slackMessage.id,
            sentToBdrId: slackMessage.sentToBdrId,
            title: slackMessage.title,
            content: slackMessage.content,
            messageType: slackMessage.messageType,
            deliveryStatus: slackMessage.status,
            sentAt: slackMessage.sentAt,
            userName: user.name,
            userEmail: user.email,
          })
          .from(slackMessage)
          .leftJoin(user, eq(slackMessage.sentToBdrId, user.id))
          .where(and(...slackConditions))
          .orderBy(desc(slackMessage.sentAt))
          .limit(1000); // Fetch more to allow proper sorting across all types

        messages.forEach((message) => {
          actions.push({
            id: message.id,
            type: "slack_message",
            timestamp: message.sentAt,
            bdrId: message.sentToBdrId,
            bdrName: message.userName,
            bdrEmail: message.userEmail,
            title: message.title ?? "Slack Message",
            description: message.messageType,
            status: message.deliveryStatus,
            metadata: {
              messageType: message.messageType,
              deliveryStatus: message.deliveryStatus,
              content: message.content
            },
          });
        });
      }

      // Sort all actions by timestamp descending
      actions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

      // Get total count before pagination
      const total = actions.length;

      // Apply pagination
      const paginatedActions = actions.slice(offset, offset + limit);

      return {
        actions: paginatedActions,
        total,
      };
    }),
});

