import { z } from "zod";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { meeting } from "~/server/db/schema";
import { eq, and, inArray, desc, gte, lte, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { syncCalendar } from "~/lib/python-client";
import type { Attendee, Organizer } from "~/server/types";

/**
 * Meetings tRPC Router
 * 
 * Queries meetings data from PostgreSQL (synced by Python backend).
 * All endpoints enforce team-based access control.
 */
export const meetingsRouter = createTRPCRouter({
  /**
   * Get meetings for BDM's team with pagination and filtering
   */
  getMeetings: managerProcedure
    .input(
      z.object({
        bdrId: z.string().optional(), // Filter by specific BDR
        status: z.enum(["scheduled", "completed", "cancelled", "no-show"]).optional(),
        meetingType: z.enum(["discovery", "demo", "follow-up", "check-in"]).optional(),
        startDate: z.date().optional(), // Filter by start time range
        endDate: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { bdrId, status, meetingType, startDate, endDate, limit, offset } = input;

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
            message: "You can only view meetings for BDRs in your team",
          });
        }
        
        conditions.push(eq(meeting.bdrId, bdrId));
      } else {
        // Show all meetings from managed teams
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
        
        if (managedBdrIds.length === 0) {
          return { meetings: [], total: 0 };
        }
        
        conditions.push(inArray(meeting.bdrId, managedBdrIds));
      }

      // Filter by status
      if (status) {
        conditions.push(eq(meeting.status, status));
      }

      // Filter by meeting type
      if (meetingType) {
        conditions.push(eq(meeting.meetingType, meetingType));
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(meeting.startTime, startDate));
      }
      if (endDate) {
        conditions.push(lte(meeting.startTime, endDate));
      }

      // Query meetings
      const meetings = await ctx.db
        .select()
        .from(meeting)
        .where(and(...conditions))
        .orderBy(desc(meeting.startTime))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [countResult] = await ctx.db
        .select({ count: sql<number>`count(*)` })
        .from(meeting)
        .where(and(...conditions));

      return {
        meetings: meetings.map((m) => ({
          ...m,
          attendees: m.attendees ? JSON.parse(m.attendees) as Array<Attendee> : [],
          organizer: m.organizer ? JSON.parse(m.organizer) as Organizer | null : null,
          aiActionItems: m.aiActionItems ? JSON.parse(m.aiActionItems) as string[] : [],
        })),
        total: countResult?.count ?? 0,
      };
    }),

  /**
   * Get a single meeting by ID
   */
  getMeetingById: managerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const meetingRecord = await ctx.db
        .select()
        .from(meeting)
        .where(eq(meeting.id, input.id))
        .limit(1);

      if (meetingRecord.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      }

      const m = meetingRecord[0]!;

      // Verify BDR is in manager's team
      const { getManagedTeamMemberIds } = await import("../helpers/team-context");
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(m.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view meetings for BDRs in your team",
        });
      }

      return {
        ...m,
        attendees: m.attendees ? JSON.parse(m.attendees) as Array<Attendee> : [],
        organizer: m.organizer ? JSON.parse(m.organizer) as Organizer | null : null,
        aiActionItems: m.aiActionItems ? JSON.parse(m.aiActionItems) as string[]  : [],
      };
    }),

  /**
   * Get meeting statistics for BDM's team
   */
  getMeetingStats: managerProcedure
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

        conditions.push(eq(meeting.bdrId, bdrId));
      } else {
        const { getManagedTeamMemberIds } = await import("../helpers/team-context");
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (managedBdrIds.length === 0) {
          return {
            totalMeetings: 0,
            scheduled: 0,
            completed: 0,
            cancelled: 0,
            noShows: 0,
            byType: {},
            bySentiment: {},
          };
        }

        conditions.push(inArray(meeting.bdrId, managedBdrIds));
      }

      // Filter by date range
      if (startDate) {
        conditions.push(gte(meeting.startTime, startDate));
      }
      if (endDate) {
        conditions.push(lte(meeting.startTime, endDate));
      }

      // Get all meetings matching criteria
      const meetings = await ctx.db
        .select()
        .from(meeting)
        .where(and(...conditions));

      // Calculate statistics
      const stats = {
        totalMeetings: meetings.length,
        scheduled: meetings.filter((m) => m.status === "scheduled").length,
        completed: meetings.filter((m) => m.status === "completed").length,
        cancelled: meetings.filter((m) => m.status === "cancelled").length,
        noShows: meetings.filter((m) => m.status === "no-show").length,
        byType: {} as Record<string, number>,
        bySentiment: {} as Record<string, number>,
      };

      // Count by meeting type
      for (const m of meetings) {
        if (m.meetingType) {
          stats.byType[m.meetingType] = (stats.byType[m.meetingType] ?? 0) + 1;
        }
      }

      // Count by sentiment
      for (const m of meetings) {
        if (m.sentiment) {
          stats.bySentiment[m.sentiment] = (stats.bySentiment[m.sentiment] ?? 0) + 1;
        }
      }

      return stats;
    }),

  /**
   * Trigger calendar sync for a BDR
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
        const result = await syncCalendar(input.bdrId);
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

