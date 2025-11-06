import { z } from "zod";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { emailConversation, emailMessage, emailInsight, user, accountEntity, prospect } from "~/server/db/schema";
import { eq, and, inArray, desc, gte, lte, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { syncEmails } from "~/lib/python-client";
import type { EmailParticipant } from "~/server/types";
import { calculatePercentageChange, safeJsonParse } from "~/lib/utils";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { logger } from "~/lib/logger";

/**
 * Emails tRPC Router
 * 
 * Queries email data from PostgreSQL (synced from Gmail by Python backend).
 * Handles conversations (threads), individual messages, and AI insights.
 * All endpoints enforce team-based access control.
 */
export const emailsRouter = createTRPCRouter({
  /**
   * Get email conversations for BDM's team with pagination and filtering
   */
  getConversations: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(), // Filter by specific BDR
        status: z.enum(["active", "archived", "snoozed"]).optional(),
        intent: z.enum(["interested", "question", "reschedule", "not-interested", "out-of-office"]).optional(),
        startDate: z.date().optional(), // Filter by last message date
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, status, intent, startDate, endDate, limit, offset } = input;

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        // Verify BDR is in manager's team
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view emails for BDRs in your team",
          });
        }

        conditions.push(eq(emailConversation.bdrId, bdrId));
      } else {
        // Show all conversations from managed teams
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (managedBdrIds.length === 0) {
          return [];
        }

        conditions.push(inArray(emailConversation.bdrId, managedBdrIds));
      }

      // Filter by status
      if (status) {
        conditions.push(eq(emailConversation.status, status));
      }

      // Filter by intent
      if (intent) {
        conditions.push(eq(emailConversation.latestIntent, intent));
      }

      // Filter by date range (last message)
      if (startDate) {
        conditions.push(gte(emailConversation.lastMessageAt, startDate));
      }
      if (endDate) {
        conditions.push(lte(emailConversation.lastMessageAt, endDate));
      }

      // Query conversations with BDR, account, and prospect details
      const conversations = await ctx.db
        .select({
          conversation: emailConversation,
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
        .from(emailConversation)
        .leftJoin(user, eq(emailConversation.bdrId, user.id))
        .leftJoin(accountEntity, eq(emailConversation.accountId, accountEntity.id))
        .leftJoin(prospect, eq(emailConversation.prospectId, prospect.id))
        .where(and(...conditions))
        .orderBy(desc(emailConversation.lastMessageAt))
        .limit(limit)
        .offset(offset);

      return conversations.filter(({ bdr }) => bdr).map(({ conversation, bdr, account, prospect: prospectData }) => ({
        ...conversation,
        bdr,
        account: account ?? undefined,
        prospect: prospectData ?? undefined,
        participants: safeJsonParse<EmailParticipant[]>(conversation.participants, [], "participants"),
        labels: safeJsonParse<string[]>(conversation.labels, [], "labels"),
      }));
    }),

  /**
   * Get a single conversation by ID with its messages
   */
  getConversationById: managerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [conversationRecord] = await ctx.db
        .select({
          conversation: emailConversation,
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
        .from(emailConversation)
        .where(eq(emailConversation.id, input.id))
        .leftJoin(accountEntity, eq(emailConversation.accountId, accountEntity.id))
        .leftJoin(prospect, eq(emailConversation.prospectId, prospect.id))
        .limit(1);

      if (!conversationRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Conversation not found",
        });
      }

      const { conversation, account: accountData, prospect: prospectData } = conversationRecord;

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(conversation.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view emails for BDRs in your team",
        });
      }

      // Get messages for this conversation
      const messages = await ctx.db
        .select()
        .from(emailMessage)
        .where(eq(emailMessage.conversationId, conversation.id))
        .orderBy(desc(emailMessage.receivedAt));

      return {
        ...conversation,
        account: accountData ?? undefined,
        prospect: prospectData ?? undefined,
        participants: conversation.participants ? JSON.parse(conversation.participants) as EmailParticipant[] : [],
        labels: conversation.labels ? JSON.parse(conversation.labels) as string[] : [],
        messages: messages.map((m) => ({
          ...m,
          to: m.to ? JSON.parse(m.to) as EmailParticipant[] : [],
          cc: m.cc ? JSON.parse(m.cc) as EmailParticipant[] | null : null,
          bcc: m.bcc ? JSON.parse(m.bcc) as EmailParticipant[] | null : null,
        })),
      };
    }),

  /**
   * Get messages for a specific conversation with filtering
   */
  getMessages: managerProcedure
    .input(
      z.object({
        conversationId: z.string(),
        direction: z.enum(["sent", "received"]).optional(),
        isRead: z.boolean().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { conversationId, direction, isRead, limit, offset } = input;

      // First verify the conversation exists and user has access
      const conversationRecord = await ctx.db
        .select()
        .from(emailConversation)
        .where(eq(emailConversation.id, conversationId))
        .limit(1);

      if (conversationRecord.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Conversation not found",
        });
      }

      const conversation = conversationRecord[0]!;

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(conversation.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view emails for BDRs in your team",
        });
      }

      // Build where conditions
      const conditions = [eq(emailMessage.conversationId, conversationId)];

      if (direction) {
        conditions.push(eq(emailMessage.direction, direction));
      }

      if (isRead !== undefined) {
        conditions.push(eq(emailMessage.isRead, isRead));
      }

      // Query messages
      const messages = await ctx.db
        .select()
        .from(emailMessage)
        .where(and(...conditions))
        .orderBy(emailMessage.receivedAt)
        .limit(limit)
        .offset(offset);

      return messages.map((m) => ({
        ...m,
        to: m.to ? JSON.parse(m.to) as EmailParticipant[] : [],
        cc: m.cc ? JSON.parse(m.cc) as EmailParticipant[] | null : null,
        bcc: m.bcc ? JSON.parse(m.bcc) as EmailParticipant[] | null : null,
      }));
    }),

  /**
   * Get AI-generated email insights for BDM's team
   */
  getInsights: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(),
        insightType: z.enum(["response_time_slow", "engagement_spike", "hot_lead", "follow_up_needed", "competitor_mentioned", "pricing_question", "decision_maker_engaged"]).optional(), // 'response_time_slow', 'hot_lead', 'follow_up_needed', etc.
        severity: z.enum(["info", "warning", "critical"]).optional(),
        actionable: z.boolean().optional(),
        includeDismissed: z.boolean().default(false),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, insightType, severity, actionable, includeDismissed, startDate, endDate, limit, offset } = input;

      // Build where conditions
      const conditions = [];

      // Filter by BDR in managed teams
      if (bdrId) {
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (!managedBdrIds.includes(bdrId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view insights for BDRs in your team",
          });
        }

        conditions.push(eq(emailInsight.bdrId, bdrId));
      } else {
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (managedBdrIds.length === 0) {
          return [];
        }

        conditions.push(inArray(emailInsight.bdrId, managedBdrIds));
      }

      // Filter by insight type
      if (insightType) {
        conditions.push(eq(emailInsight.insightType, insightType));
      }

      // Filter by severity
      if (severity) {
        conditions.push(eq(emailInsight.severity, severity));
      }

      // Filter by actionable
      if (actionable !== undefined) {
        conditions.push(eq(emailInsight.actionable, actionable));
      }

      // Filter out dismissed insights unless requested
      if (!includeDismissed) {
        conditions.push(sql`${emailInsight.dismissedAt} IS NULL`);
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(emailInsight.createdAt, startDate));
      }
      if (endDate) {
        conditions.push(lte(emailInsight.createdAt, endDate));
      }

      // Query insights
      const insights = await ctx.db
        .select()
        .from(emailInsight)
        .where(and(...conditions))
        .orderBy(desc(emailInsight.createdAt))
        .limit(limit)
        .offset(offset);

      return insights.map((i) => ({
        ...i,
        metadata: i.metadata ? JSON.parse(i.metadata) as Record<string, string | number | boolean | null> | null : null,
      }))
    }),

  /**
   * Get email statistics for BDM's team
   */
  getEmailStats: managerProcedure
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
        const conversationConditions = [];
        const messageConditions = [];

        // Filter by BDR in managed teams
        if (bdrId) {
          
          const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

          if (!managedBdrIds.includes(bdrId)) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "You can only view statistics for BDRs in your team",
            });
          }

          conversationConditions.push(eq(emailConversation.bdrId, bdrId));
        } else {
          const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

          if (managedBdrIds.length === 0) {
            return {
              totalConversations: 0,
              activeConversations: 0,
              totalMessages: 0,
              sentMessages: 0,
              receivedMessages: 0,
              unreadMessages: 0,
              avgResponseTime: 0,
              byIntent: {},
              bySentiment: {},
              byUrgency: {},
              responseRate: 0,
              sentimentScore: 0,
            };
          }

          conversationConditions.push(inArray(emailConversation.bdrId, managedBdrIds));
        }

        // Filter by date range
        if (start) {
          conversationConditions.push(gte(emailConversation.lastMessageAt, start));
        }
        if (end) {
          conversationConditions.push(lte(emailConversation.lastMessageAt, end));
        }

        // Get all conversations matching criteria
        const conversations = await ctx.db
          .select()
          .from(emailConversation)
          .where(and(...conversationConditions));

        // Get conversation IDs for message queries
        const conversationIds = conversations.map((c) => c.id);

        let messages: typeof emailMessage.$inferSelect[] = [];
        if (conversationIds.length > 0) {
          messageConditions.push(inArray(emailMessage.conversationId, conversationIds));

          // Filter messages by date if specified
          if (start) {
            messageConditions.push(gte(emailMessage.receivedAt, start));
          }
          if (end) {
            messageConditions.push(lte(emailMessage.receivedAt, end));
          }

          messages = await ctx.db
            .select()
            .from(emailMessage)
            .where(and(...messageConditions));
        }

        // Calculate statistics
        const sentMessages = messages.filter((m) => m.direction === "sent");
        const receivedMessages = messages.filter((m) => m.direction === "received");
        const unreadMessages = messages.filter((m) => !m.isRead);

        // Calculate average response time (simplified - time between received and next sent)
        let totalResponseTime = 0;
        let responseCount = 0;

        // Group messages by conversation for response time calculation
        const messagesByConv = new Map<string, typeof emailMessage.$inferSelect[]>();
        for (const msg of messages) {
          if (!messagesByConv.has(msg.conversationId)) {
            messagesByConv.set(msg.conversationId, []);
          }
          messagesByConv.get(msg.conversationId)!.push(msg);
        }

        // Calculate response times
        for (const [, convMessages] of messagesByConv) {
          const sortedMessages = [...convMessages].sort((a, b) =>
            new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime()
          );

          for (let i = 0; i < sortedMessages.length - 1; i++) {
            const current = sortedMessages[i]!;
            const next = sortedMessages[i + 1]!;

            if (current.direction === "received" && next.direction === "sent") {
              const responseTime = new Date(next.receivedAt).getTime() - new Date(current.receivedAt).getTime();
              totalResponseTime += responseTime;
              responseCount++;
            }
          }
        }

        const avgResponseTime = responseCount > 0 ? Math.round(totalResponseTime / responseCount / (1000 * 60 * 60)) : 0; // Convert to hours

        const byIntent: Record<string, number> = {};
        const bySentiment: Record<string, number> = {};
        const byUrgency: Record<string, number> = {};

        // Count by intent
        for (const m of messages) {
          if (m.intent) {
            byIntent[m.intent] = (byIntent[m.intent] ?? 0) + 1;
          }
        }

        // Count by sentiment
        for (const m of messages) {
          if (m.sentiment) {
            bySentiment[m.sentiment] = (bySentiment[m.sentiment] ?? 0) + 1;
          }
        }

        // Count by urgency
        for (const m of messages) {
          if (m.urgency) {
            byUrgency[m.urgency] = (byUrgency[m.urgency] ?? 0) + 1;
          }
        }

        // Calculate derived metrics (similar to EmailsKPISection)
        const responseRate = receivedMessages.length > 0
          ? (sentMessages.length / receivedMessages.length) * 100
          : 0;

        const positiveSentiment = bySentiment.positive ?? 0;
        const sentimentScore = messages.length > 0
          ? (positiveSentiment / messages.length) * 100
          : 0;

        const stats = {
          totalConversations: conversations.length,
          activeConversations: conversations.filter((c) => c.status === "active").length,
          totalMessages: messages.length,
          sentMessages: sentMessages.length,
          receivedMessages: receivedMessages.length,
          unreadMessages: unreadMessages.length,
          avgResponseTime,
          byIntent,
          bySentiment,
          byUrgency,
          responseRate: Math.round(responseRate * 100) / 100,
          sentimentScore: Math.round(sentimentScore * 100) / 100,
        };
        
        return stats;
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
          responseRate: calculatePercentageChange(previousStats.responseRate, currentStats.responseRate),
          avgResponseTime: calculatePercentageChange(previousStats.avgResponseTime, currentStats.avgResponseTime),
          activeConversations: calculatePercentageChange(previousStats.activeConversations, currentStats.activeConversations),
          sentimentScore: calculatePercentageChange(previousStats.sentimentScore, currentStats.sentimentScore),
        };
      }

      return {
        ...currentStats,
        changes,
      };
    }),

  /**
   * Dismiss an email insight
   */
  dismissInsight: managerProcedure
    .input(z.object({ insightId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Get the insight
      const insightRecord = await ctx.db
        .select()
        .from(emailInsight)
        .where(eq(emailInsight.id, input.insightId))
        .limit(1);

      if (insightRecord.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Insight not found",
        });
      }

      const insight = insightRecord[0]!;

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(insight.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only dismiss insights for BDRs in your team",
        });
      }

      // Update the insight
      await ctx.db
        .update(emailInsight)
        .set({
          dismissedAt: new Date(),
          dismissedBy: ctx.user.id,
        })
        .where(eq(emailInsight.id, input.insightId));

      return { success: true };
    }),

  /**
   * Trigger Gmail email sync for a BDR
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
        const result = await syncEmails(input.bdrId);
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
});

