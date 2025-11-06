import { eq, inArray, desc, gte, and } from "drizzle-orm";
import { teamMember, user, call, meeting, emailConversation, emailMessage, callInsight, meetingFeedback, team } from "~/server/db/schema";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { logger } from "~/lib/logger";

/**
 * Teams tRPC Router
 * 
 * Queries team and team member data.
 * All endpoints enforce team-based access control.
 */
export const teamsRouter = createTRPCRouter({
  getTeams: managerProcedure.output(z.array(z.object({ id: z.string(), name: z.string() }))).query(async ({ ctx }) => {
    const { managedTeamIds } = ctx;
    const teams = await ctx.db
      .select({ id: team.id, name: team.name })
      .from(team)
      .where(inArray(team.id, managedTeamIds));
    return teams.map((team) => ({ id: team.id, name: team.name }));
  }),
  /**
   * Get team members for BDM's managed teams
   */
  getTeamMembers: managerProcedure.output(z.array(z.object({ id: z.string(), name: z.string(), email: z.string().nullable(), image: z.string().nullable() }))).query(async ({ ctx }) => {
    const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

    if (managedBdrIds.length === 0) {
      return [];
    }

    // Fetch user details for all managed BDRs
    const members = await ctx.db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      })
      .from(user)
      .where(inArray(user.id, managedBdrIds));

    return members.map((member) => ({
      id: member.id,
      name: member.name ?? "Unknown",
      email: member.email,
      image: member.image,
    }));
  }),
  removeMember: managerProcedure.input(z.object({ memberId: z.string() })).mutation(async ({ ctx, input }) => {
    logger.debug("Removing member:", input.memberId);
    const result = await ctx.db.delete(teamMember).where(eq(teamMember.userId, input.memberId)).returning();
    logger.debug("Result:", result);
    if (result.length === 0) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Team member not found",
      });
    }
    return { success: true, memberId: input.memberId };
  }),

  /**
   * Get team member details by ID
   */
  getMemberById: managerProcedure
    .input(z.object({ memberId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { memberId } = input;

      // Verify member is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(memberId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view members in your team",
        });
      }

      // Fetch the specific team member with user details
      const member = await ctx.db
        .select({
          id: teamMember.id,
          role: teamMember.role,
          userId: teamMember.userId,
          teamId: teamMember.teamId,
          joinedAt: teamMember.joinedAt,
          name: user.name,
          email: user.email,
          image: user.image,
        })
        .from(teamMember)
        .leftJoin(user, eq(teamMember.userId, user.id))
        .where(eq(teamMember.userId, memberId))
        .limit(1);

      if (!member.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Member not found",
        });
      }

      return member[0];
    }),

  /**
   * Get member activity data (calls, meetings, emails) for a specific team member
   */
  getMemberActivity: managerProcedure
    .input(z.object({ memberId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { managedTeamIds } = ctx;
      const { memberId } = input;

      // Verify member is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(memberId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view activity for BDRs in your team",
        });
      }

      // Get date range for recent activity (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Fetch recent calls
      const recentCalls = await ctx.db
        .select()
        .from(call)
        .where(
          and(
            eq(call.bdrId, memberId),
            gte(call.startTime, thirtyDaysAgo)
          )
        )
        .orderBy(desc(call.startTime))
        .limit(10);

      // Fetch recent meetings
      const recentMeetings = await ctx.db
        .select()
        .from(meeting)
        .where(
          and(
            eq(meeting.bdrId, memberId),
            gte(meeting.startTime, thirtyDaysAgo)
          )
        )
        .orderBy(desc(meeting.startTime))
        .limit(10);

      // Fetch recent email conversations
      const recentEmailConversations = await ctx.db
        .select()
        .from(emailConversation)
        .where(
          and(
            eq(emailConversation.bdrId, memberId),
            gte(emailConversation.lastMessageAt, thirtyDaysAgo)
          )
        )
        .orderBy(desc(emailConversation.lastMessageAt))
        .limit(10);

      // Get recent email messages from these conversations
      const conversationIds = recentEmailConversations.map(conv => conv.id);
      let recentEmailMessages: typeof emailMessage.$inferSelect[] = [];

      if (conversationIds.length > 0) {
        recentEmailMessages = await ctx.db
          .select()
          .from(emailMessage)
          .where(
            and(
              inArray(emailMessage.conversationId, conversationIds),
              gte(emailMessage.receivedAt, thirtyDaysAgo)
            )
          )
          .orderBy(desc(emailMessage.receivedAt))
          .limit(20);
      }

      // Fetch call insights for recent calls
      const callIds = recentCalls.map(c => c.id);
      const callInsights = callIds.length > 0 ? await ctx.db
        .select()
        .from(callInsight)
        .where(inArray(callInsight.callId, callIds))
        : [];

      // Fetch meeting feedback for recent meetings
      const meetingIds = recentMeetings.map(m => m.id);
      const meetingFeedbacks = meetingIds.length > 0 ? await ctx.db
        .select()
        .from(meetingFeedback)
        .where(inArray(meetingFeedback.meetingId, meetingIds))
        : [];

      // Note: Email insights could be used in the future for additional context
      // Currently using message snippets for email summaries

      // Calculate call statistics
      const totalCalls = recentCalls.length;
      const completedCalls = recentCalls.filter(c => c.disposition === "connected").length;
      const totalCallDuration = recentCalls.reduce((sum, c) => sum + (c.duration ?? 0), 0);

      // Calculate meeting statistics
      const totalMeetings = recentMeetings.length;
      const completedMeetings = recentMeetings.filter(m => m.status === "completed").length;
      const upcomingMeetings = recentMeetings.filter(m => m.status === "scheduled").length;

      // Calculate email statistics
      const sentEmails = recentEmailMessages.filter(m => m.direction === "sent").length;
      const receivedEmails = recentEmailMessages.filter(m => m.direction === "received").length;
      const responseRate = receivedEmails > 0 ? Math.round((sentEmails / receivedEmails) * 100) : 0;

      return {
        calls: {
          total: totalCalls,
          completed: completedCalls,
          duration: totalCallDuration,
          recent: recentCalls.map(c => {
            const insight = callInsights.find(i => i.callId === c.id);
            const recommendations = insight?.recommendations
              ? (JSON.parse(insight.recommendations) as string[])
              : [];

            return {
              id: c.id,
              date: c.startTime,
              duration: c.duration ?? 0,
              outcome: c.callOutcome ?? "unknown",
              client: c.contactName ?? "Unknown Client",
              summary: c.aiSummary ?? c.description ?? undefined,
              keyPoints: recommendations.length > 0 ? recommendations.slice(0, 5) : undefined,
            };
          }),
        },
        meetings: {
          total: totalMeetings,
          completed: completedMeetings,
          upcoming: upcomingMeetings,
          recent: recentMeetings.map(m => {
            const feedback = meetingFeedbacks.find(f => f.meetingId === m.id);
            const attendeesList = m.attendees
              ? (JSON.parse(m.attendees) as Array<{ email?: string; name?: string }>)
                .map(a => a.name ?? a.email ?? "Unknown")
                .filter(Boolean)
              : [];

            // Build key points from feedback
            const keyPoints: string[] = [];
            if (feedback) {
              if (feedback.nextSteps) keyPoints.push(`Next Steps: ${feedback.nextSteps}`);

              const painPoints = feedback.painPoints
                ? (JSON.parse(feedback.painPoints) as string[])
                : [];
              painPoints.forEach(point => keyPoints.push(point));

              if (feedback.budgetRange) keyPoints.push(`Budget: ${feedback.budgetRange}`);
              if (feedback.timeline) keyPoints.push(`Timeline: ${feedback.timeline}`);
            }

            return {
              id: m.id,
              title: m.title ?? "Untitled Meeting",
              date: m.startTime,
              duration: m.endTime && m.startTime ? Math.round((new Date(m.endTime).getTime() - new Date(m.startTime).getTime()) / (1000 * 60)) : 0,
              attendees: attendeesList.length,
              status: m.status ?? "scheduled",
              summary: m.aiSummary ?? m.description ?? undefined,
              keyPoints: keyPoints.length > 0 ? keyPoints.slice(0, 5) : undefined,
              attendeesList: attendeesList.length > 0 ? attendeesList : undefined,
            };
          }),
        },
        emails: {
          sent: sentEmails,
          received: receivedEmails,
          responseRate,
          recent: recentEmailMessages.map(m => {
            // Parse recipients
            const toRecipients = m.to ? (JSON.parse(m.to) as Array<{ email?: string; name?: string }>) : [];
            const recipient = m.direction === "sent"
              ? (toRecipients[0]?.name ?? toRecipients[0]?.email ?? undefined)
              : m.from;

            return {
              id: m.id,
              subject: m.subject ?? "No Subject",
              date: m.receivedAt,
              type: m.direction,
              status: m.isRead ? "read" : "unread" as string,
              summary: m.snippet ?? undefined,
              recipient,
            };
          }),
        },
      };
    }),

  /**
   * Get team settings including sales methodology
   */
  getTeamSettings: managerProcedure
    .input(z.object({ teamId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { managedTeamIds } = ctx;
      
      // Verify the team is managed by this user
      if (!managedTeamIds.includes(input.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view settings for teams you manage",
        });
      }

      const [teamData] = await ctx.db
        .select()
        .from(team)
        .where(eq(team.id, input.teamId));
      
      if (!teamData) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found" });
      }
      
      return teamData;
    }),

  /**
   * Update team sales methodology
   */
  updateSalesMethodology: managerProcedure
    .input(
      z.object({
        teamId: z.string(),
        salesMethodology: z.string().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { managedTeamIds } = ctx;
      
      // Verify the team is managed by this user
      if (!managedTeamIds.includes(input.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only update settings for teams you manage",
        });
      }

      await ctx.db
        .update(team)
        .set({
          salesMethodology: input.salesMethodology,
          updatedAt: new Date(),
        })
        .where(eq(team.id, input.teamId));

      return { success: true };
    }),
});

