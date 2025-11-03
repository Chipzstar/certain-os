import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, gte, ilike, inArray, lte, or, sql } from "drizzle-orm";
import { z } from "zod";
import {
  accountEntity,
  call,
  emailConversation,
  meeting,
  prospect,
  team,
  touchpointMapping,
  user,
} from "~/server/db/schema";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { createTRPCRouter, managerProcedure } from "../trpc";

/**
 * Accounts tRPC Router
 *
 * Manages account and prospect data synced from Salesforce/Salesloft.
 * All endpoints enforce team-based access control.
 */
export const accountsRouter = createTRPCRouter({
  /**
   * List accounts with pagination, filtering, and search
   */
  list: managerProcedure
    .input(
      z.object({
        teamId: z.string().optional(), // Filter by specific team
        search: z.string().optional(), // Search by name or domain
        status: z.enum(["active", "inactive", "archived"]).optional(),
        engagementTrend: z
          .enum(["increasing", "steady", "decreasing"])
          .optional(),
        minEngagementScore: z.number().min(0).max(100).optional(),
        maxEngagementScore: z.number().min(0).max(100).optional(),
        industry: z.string().optional(),
        sortBy: z
          .enum([
            "name",
            "engagementScore",
            "totalTouchpoints",
            "lastTouchedAt",
            "createdAt",
          ])
          .default("engagementScore"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const {
        teamId,
        search,
        status,
        engagementTrend,
        minEngagementScore,
        maxEngagementScore,
        industry,
        sortBy,
        sortOrder,
        limit,
        offset,
      } = input;

      // Get manager's teams
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (managedTeamIds.length === 0) {
        return { accounts: [], total: 0 };
      }

      // Build where conditions
      const conditions = [];

      // Filter by manager's teams
      if (teamId) {
        if (!managedTeamIds.includes(teamId)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only view accounts for your teams",
          });
        }
        conditions.push(eq(accountEntity.teamId, teamId));
      } else {
        conditions.push(inArray(accountEntity.teamId, managedTeamIds));
      }

      // Search by name or domain
      if (search) {
        conditions.push(
          or(
            ilike(accountEntity.name, `%${search}%`),
            ilike(accountEntity.domain, `%${search}%`),
          ),
        );
      }

      // Filter by status
      if (status) {
        conditions.push(eq(accountEntity.status, status));
      }

      // Filter by engagement trend
      if (engagementTrend) {
        conditions.push(eq(accountEntity.engagementTrend, engagementTrend));
      }

      // Filter by engagement score range
      if (minEngagementScore !== undefined) {
        conditions.push(
          gte(accountEntity.engagementScore, minEngagementScore),
        );
      }
      if (maxEngagementScore !== undefined) {
        conditions.push(
          lte(accountEntity.engagementScore, maxEngagementScore),
        );
      }

      // Filter by industry
      if (industry) {
        conditions.push(ilike(accountEntity.industry, `%${industry}%`));
      }

      // Determine sort column
      const sortColumn = {
        name: accountEntity.name,
        engagementScore: accountEntity.engagementScore,
        totalTouchpoints: accountEntity.totalTouchpoints,
        lastTouchedAt: accountEntity.lastTouchedAt,
        createdAt: accountEntity.createdAt,
      }[sortBy];

      // Query accounts with counts
      const accounts = await ctx.db
        .select({
          account: accountEntity,
          team: {
            id: team.id,
            name: team.name,
          },
          prospectCount: sql<number>`(
            SELECT COUNT(*)::int
            FROM "certain-os_prospect"
            WHERE "accountId" = ${accountEntity.id}
          )`,
        })
        .from(accountEntity)
        .leftJoin(team, eq(accountEntity.teamId, team.id))
        .where(and(...conditions))
        .orderBy(sortOrder === "desc" ? desc(sortColumn) : sortColumn)
        .limit(limit)
        .offset(offset);

      // Get total count
      const [{ total }] = await ctx.db
        .select({ total: count() })
        .from(accountEntity)
        .where(and(...conditions));

      return {
        accounts,
        total,
      };
    }),

  /**
   * Get account by ID with full details
   */
  getById: managerProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      // Get account with team info
      const [account] = await ctx.db
        .select({
          account: accountEntity,
          team: {
            id: team.id,
            name: team.name,
          },
        })
        .from(accountEntity)
        .leftJoin(team, eq(accountEntity.teamId, team.id))
        .where(eq(accountEntity.id, input.id));

      if (!account) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Account not found",
        });
      }

      // Verify manager has access to this team
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (!managedTeamIds.includes(account.account.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view accounts for your teams",
        });
      }

      // Get prospects for this account
      const prospects = await ctx.db
        .select({
          id: prospect.id,
          email: prospect.email,
          name: prospect.name,
          title: prospect.title,
          engagementScore: prospect.engagementScore,
          responseRate: prospect.responseRate,
          showUpRate: prospect.showUpRate,
          totalTouchpoints: prospect.totalTouchpoints,
          lastTouchedAt: prospect.lastTouchedAt,
        })
        .from(prospect)
        .where(eq(prospect.accountId, input.id))
        .orderBy(desc(prospect.engagementScore));

      // Get touchpoint counts
      const [touchpointCounts] = await ctx.db
        .select({
          emails: sql<number>`COUNT(CASE WHEN ${emailConversation.id} IS NOT NULL THEN 1 END)::int`,
          calls: sql<number>`COUNT(CASE WHEN ${call.id} IS NOT NULL THEN 1 END)::int`,
          meetings: sql<number>`COUNT(CASE WHEN ${meeting.id} IS NOT NULL THEN 1 END)::int`,
        })
        .from(accountEntity)
        .leftJoin(
          emailConversation,
          eq(emailConversation.accountId, accountEntity.id),
        )
        .leftJoin(call, eq(call.accountId, accountEntity.id))
        .leftJoin(meeting, eq(meeting.accountId, accountEntity.id))
        .where(eq(accountEntity.id, input.id));

      return {
        ...account,
        prospects,
        touchpointCounts,
      };
    }),

  /**
   * Get touchpoints for an account (timeline view)
   */
  getTouchpoints: managerProcedure
    .input(
      z.object({
        accountId: z.string(),
        type: z.enum(["email", "call", "meeting", "all"]).default("all"),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { accountId, type, startDate, endDate, limit, offset } = input;

      // Verify account exists and manager has access
      const [account] = await ctx.db
        .select({ teamId: accountEntity.teamId })
        .from(accountEntity)
        .where(eq(accountEntity.id, accountId));

      if (!account) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Account not found",
        });
      }

      // Verify manager has access to this team
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (!managedTeamIds.includes(account.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view accounts for your teams",
        });
      }

      // Build touchpoint timeline
      const touchpoints: Array<{
        id: string;
        type: "email" | "call" | "meeting";
        timestamp: Date;
        title: string;
        description: string | null;
        bdr: { id: string; name: string | null; email: string | null };
        prospect: {
          id: string | null;
          name: string | null;
          email: string | null;
        };
        metadata: Record<string, unknown>;
      }> = [];

      // Fetch emails if needed
      if (type === "all" || type === "email") {
        const emails = await ctx.db
          .select({
            id: emailConversation.id,
            timestamp: emailConversation.createdAt,
            subject: emailConversation.subject,
            bdrId: emailConversation.bdrId,
            bdrName: user.name,
            bdrEmail: user.email,
            prospectId: emailConversation.prospectId,
            prospectName: prospect.name,
            prospectEmail: prospect.email,
            emailCount: emailConversation.emailCount,
            sentiment: emailConversation.sentiment,
          })
          .from(emailConversation)
          .leftJoin(user, eq(emailConversation.bdrId, user.id))
          .leftJoin(prospect, eq(emailConversation.prospectId, prospect.id))
          .where(
            and(
              eq(emailConversation.accountId, accountId),
              startDate
                ? gte(emailConversation.createdAt, startDate)
                : undefined,
              endDate ? lte(emailConversation.createdAt, endDate) : undefined,
            ),
          )
          .orderBy(desc(emailConversation.createdAt))
          .limit(type === "email" ? limit : 20); // Limit per type when fetching all

        emails.forEach((email) => {
          touchpoints.push({
            id: email.id,
            type: "email",
            timestamp: email.timestamp,
            title: email.subject ?? "Email Conversation",
            description: null,
            bdr: {
              id: email.bdrId,
              name: email.bdrName,
              email: email.bdrEmail,
            },
            prospect: {
              id: email.prospectId,
              name: email.prospectName,
              email: email.prospectEmail,
            },
            metadata: {
              emailCount: email.emailCount,
              sentiment: email.sentiment,
            },
          });
        });
      }

      // Fetch calls if needed
      if (type === "all" || type === "call") {
        const calls = await ctx.db
          .select({
            id: call.id,
            timestamp: call.startTime,
            title: call.subject,
            description: call.description,
            bdrId: call.bdrId,
            bdrName: user.name,
            bdrEmail: user.email,
            prospectId: call.prospectId,
            prospectName: prospect.name,
            prospectEmail: prospect.email,
            duration: call.duration,
            sentiment: call.sentiment,
          })
          .from(call)
          .leftJoin(user, eq(call.bdrId, user.id))
          .leftJoin(prospect, eq(call.prospectId, prospect.id))
          .where(
            and(
              eq(call.accountId, accountId),
              startDate ? gte(call.startTime, startDate) : undefined,
              endDate ? lte(call.startTime, endDate) : undefined,
            ),
          )
          .orderBy(desc(call.startTime))
          .limit(type === "call" ? limit : 20);

        calls.forEach((callItem) => {
          touchpoints.push({
            id: callItem.id,
            type: "call",
            timestamp: callItem.timestamp,
            title: callItem.title ?? "Phone Call",
            description: callItem.description,
            bdr: {
              id: callItem.bdrId,
              name: callItem.bdrName,
              email: callItem.bdrEmail,
            },
            prospect: {
              id: callItem.prospectId,
              name: callItem.prospectName,
              email: callItem.prospectEmail,
            },
            metadata: {
              duration: callItem.duration,
              sentiment: callItem.sentiment,
            },
          });
        });
      }

      // Fetch meetings if needed
      if (type === "all" || type === "meeting") {
        const meetings = await ctx.db
          .select({
            id: meeting.id,
            timestamp: meeting.startTime,
            title: meeting.title,
            description: meeting.description,
            bdrId: meeting.bdrId,
            bdrName: user.name,
            bdrEmail: user.email,
            prospectId: meeting.prospectId,
            prospectName: prospect.name,
            prospectEmail: prospect.email,
            status: meeting.status,
            meetingType: meeting.meetingType,
            probability: meeting.probability,
          })
          .from(meeting)
          .leftJoin(user, eq(meeting.bdrId, user.id))
          .leftJoin(prospect, eq(meeting.prospectId, prospect.id))
          .where(
            and(
              eq(meeting.accountId, accountId),
              startDate ? gte(meeting.startTime, startDate) : undefined,
              endDate ? lte(meeting.startTime, endDate) : undefined,
            ),
          )
          .orderBy(desc(meeting.startTime))
          .limit(type === "meeting" ? limit : 20);

        meetings.forEach((meetingItem) => {
          touchpoints.push({
            id: meetingItem.id,
            type: "meeting",
            timestamp: meetingItem.timestamp,
            title: meetingItem.title,
            description: meetingItem.description,
            bdr: {
              id: meetingItem.bdrId,
              name: meetingItem.bdrName,
              email: meetingItem.bdrEmail,
            },
            prospect: {
              id: meetingItem.prospectId,
              name: meetingItem.prospectName,
              email: meetingItem.prospectEmail,
            },
            metadata: {
              status: meetingItem.status,
              meetingType: meetingItem.meetingType,
              probability: meetingItem.probability,
            },
          });
        });
      }

      // Sort by timestamp descending
      touchpoints.sort(
        (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
      );

      // Apply pagination
      const paginatedTouchpoints = touchpoints.slice(offset, offset + limit);

      return {
        touchpoints: paginatedTouchpoints,
        total: touchpoints.length,
      };
    }),

  /**
   * Create manual mapping override
   */
  createMappingOverride: managerProcedure
    .input(
      z.object({
        teamId: z.string(),
        identifier: z.string(), // Email or domain
        identifierType: z.enum(["domain", "email"]),
        accountId: z.string().optional(),
        prospectId: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { teamId, identifier, identifierType, accountId, prospectId } =
        input;

      // Verify manager has access to this team
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (!managedTeamIds.includes(teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only create mappings for your teams",
        });
      }

      // Verify account/prospect exists if provided
      if (accountId) {
        const [account] = await ctx.db
          .select({ id: accountEntity.id })
          .from(accountEntity)
          .where(
            and(
              eq(accountEntity.id, accountId),
              eq(accountEntity.teamId, teamId),
            ),
          );

        if (!account) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Account not found in this team",
          });
        }
      }

      if (prospectId) {
        const [prospectRecord] = await ctx.db
          .select({ id: prospect.id })
          .from(prospect)
          .where(
            and(eq(prospect.id, prospectId), eq(prospect.teamId, teamId)),
          );

        if (!prospectRecord) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Prospect not found in this team",
          });
        }
      }

      // Create mapping override
      const [mapping] = await ctx.db
        .insert(touchpointMapping)
        .values({
          id: crypto.randomUUID(),
          teamId,
          identifier,
          identifierType,
          accountId: accountId ?? null,
          prospectId: prospectId ?? null,
          source: "manual",
          createdBy: ctx.user.id,
          confidence: 100, // Manual mappings have 100% confidence
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      return mapping;
    }),

  /**
   * Get mapping overrides for a team
   */
  getMappingOverrides: managerProcedure
    .input(
      z.object({
        teamId: z.string(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { teamId, limit, offset } = input;

      // Verify manager has access to this team
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (!managedTeamIds.includes(teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view mappings for your teams",
        });
      }

      // Get manual mappings
      const mappings = await ctx.db
        .select({
          mapping: touchpointMapping,
          account: {
            id: accountEntity.id,
            name: accountEntity.name,
            domain: accountEntity.domain,
          },
          prospect: {
            id: prospect.id,
            name: prospect.name,
            email: prospect.email,
          },
          createdBy: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        })
        .from(touchpointMapping)
        .leftJoin(accountEntity, eq(touchpointMapping.accountId, accountEntity.id))
        .leftJoin(prospect, eq(touchpointMapping.prospectId, prospect.id))
        .leftJoin(user, eq(touchpointMapping.createdBy, user.id))
        .where(
          and(
            eq(touchpointMapping.teamId, teamId),
            eq(touchpointMapping.source, "manual"),
          ),
        )
        .orderBy(desc(touchpointMapping.createdAt))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [{ total }] = await ctx.db
        .select({ total: count() })
        .from(touchpointMapping)
        .where(
          and(
            eq(touchpointMapping.teamId, teamId),
            eq(touchpointMapping.source, "manual"),
          ),
        );

      return {
        mappings,
        total,
      };
    }),

  /**
   * Delete mapping override
   */
  deleteMappingOverride: managerProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Get mapping to verify team access
      const [mapping] = await ctx.db
        .select({ teamId: touchpointMapping.teamId })
        .from(touchpointMapping)
        .where(eq(touchpointMapping.id, input.id));

      if (!mapping) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Mapping not found",
        });
      }

      // Verify manager has access to this team
      const managedTeams = await ctx.db
        .select({ id: team.id })
        .from(team)
        .innerJoin(
          sql`"certain-os_team_member"`,
          sql`"certain-os_team_member"."teamId" = ${team.id} AND "certain-os_team_member"."userId" = ${ctx.user.id}`,
        );

      const managedTeamIds = managedTeams.map((t) => t.id);

      if (!managedTeamIds.includes(mapping.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only delete mappings for your teams",
        });
      }

      // Delete mapping
      await ctx.db
        .delete(touchpointMapping)
        .where(eq(touchpointMapping.id, input.id));

      return { success: true };
    }),
});

