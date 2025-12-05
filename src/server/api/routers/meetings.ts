import { TRPCError } from "@trpc/server";
import { and, desc, eq, gte, inArray, lte } from "drizzle-orm";
import { z } from "zod";
import { syncCalendar } from "~/lib/python-client";
import { calculatePercentageChange } from "~/lib/utils";
import { accountEntity, meeting, meetingFeedback, prospect, user } from "~/server/db/schema";
import type { Attendee, MeetingAlert, ProbabilityDrivers, SuggestedAction, TranscriptData } from "~/server/types";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { processRecallTranscript, type RecallTranscriptSegment, groupConsecutiveSpeakerSegments } from "~/lib/transcript-processor";
import { logger } from "~/lib/logger";
import { env } from "~/env";
import { safeJsonParse } from "~/lib/utils";
import { calculateShowRateFromMeetings } from "../helpers/meeting-helpers";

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
        const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

        if (managedBdrIds.length === 0) {
          return [];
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
        conditions.push(gte(meeting.createdAt, startDate));
      }
      if (endDate) {
        conditions.push(lte(meeting.createdAt, endDate));
      }

      // Query meetings
      const meetings = await ctx.db
        .select({
          meeting: meeting,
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
        .from(meeting)
        .leftJoin(user, eq(meeting.bdrId, user.id))
        .leftJoin(accountEntity, eq(meeting.accountId, accountEntity.id))
        .leftJoin(prospect, eq(meeting.prospectId, prospect.id))
        .where(and(...conditions))
        .orderBy(desc(meeting.startTime))
        .limit(limit)
        .offset(offset);


      return meetings.filter(({ bdr }) => bdr !== undefined).map(({ meeting: m, bdr, account, prospect: prospectData }) => ({
        ...m,
        bdr,
        account: account ?? undefined,
        prospect: prospectData ?? undefined,
        attendees: safeJsonParse<Array<Attendee>>(m.attendees, []),
        probabilityDrivers: safeJsonParse<ProbabilityDrivers | null>(m.probabilityDrivers, null),
        aiActionItems: m.aiActionItems, // Keep as JSON string, parse in component
        alerts: safeJsonParse<Array<MeetingAlert>>(m.alerts, []),
        suggestedActions: safeJsonParse<Array<SuggestedAction>>(m.suggestedActions, []),
      }))
    }),

  /**
   * Get a single meeting by ID
   */
  getMeetingById: managerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const { isAdmin } = ctx;
      const [meetingRecord] = await ctx.db
        .select({
          meeting: meeting,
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
          feedback: meetingFeedback,
        })
        .from(meeting)
        .leftJoin(user, eq(meeting.bdrId, user.id))
        .leftJoin(accountEntity, eq(meeting.accountId, accountEntity.id))
        .leftJoin(prospect, eq(meeting.prospectId, prospect.id))
        .leftJoin(meetingFeedback, eq(meeting.id, meetingFeedback.meetingId))
        .where(eq(meeting.id, input.id))
        .limit(1);

      if (!meetingRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      }

      const { meeting: m, bdr, account, prospect: prospectData, feedback } = meetingRecord;

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!isAdmin && !managedBdrIds.includes(m.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view meetings for BDRs in your team",
        });
      }

      return {
        ...m,
        bdr,
        account: account ?? undefined,
        prospect: prospectData ?? undefined,
        feedback: feedback ?? undefined,
        attendees: safeJsonParse<Array<Attendee>>(m.attendees, []),
        probabilityDrivers: safeJsonParse<ProbabilityDrivers | null>(m.probabilityDrivers, null),
        aiActionItems: m.aiActionItems, // Keep as JSON string, parse in component
        alerts: safeJsonParse<Array<MeetingAlert>>(m.alerts, []),
        suggestedActions: safeJsonParse<Array<SuggestedAction>>(m.suggestedActions, []),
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

          conditions.push(eq(meeting.bdrId, bdrId));
        } else {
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
              showRate: 0,
            };
          }

          conditions.push(inArray(meeting.bdrId, managedBdrIds));
        }

        // Filter by date range
        if (start) {
          conditions.push(gte(meeting.createdAt, start));
        }
        if (end) {
          conditions.push(lte(meeting.createdAt, end));
        }

        // Get all meetings matching criteria with BDR info for email comparison
        const meetingsWithBdr = await ctx.db
          .select({
            meeting: meeting,
            bdrEmail: user.email,
            organizer: meeting.organizer,
          })
          .from(meeting)
          .leftJoin(user, eq(meeting.bdrId, user.id))
          .where(and(...conditions));

        // Calculate statistics
        const completed = meetingsWithBdr.filter((m) => m.meeting.status === "completed").length;
        const noShows = meetingsWithBdr.filter((m) => m.meeting.status === "no-show").length;

        // Calculate show rate based on attendee responseStatus
        // Only count meetings where at least one prospect attendee (not the BDR/organizer) has "accepted"
        // Use the helper function to calculate show rate and related counts
        // This relies on meeting-helpers' calculateShowRateFromMeetings

        const { showRate } =
          calculateShowRateFromMeetings(meetingsWithBdr);

        const stats = {
          totalMeetings: meetingsWithBdr.length,
          scheduled: meetingsWithBdr.filter((m) => m.meeting.status === "scheduled").length,
          completed,
          cancelled: meetingsWithBdr.filter((m) => m.meeting.status === "cancelled").length,
          noShows,
          byType: {} as Record<string, number>,
          bySentiment: {} as Record<string, number>,
          showRate,
        };

        // Count by meeting type
        for (const { meeting: m } of meetingsWithBdr) {
          if (m.meetingType) {
            stats.byType[m.meetingType] = (stats.byType[m.meetingType] ?? 0) + 1;
          }
        }

        // Count by sentiment
        for (const { meeting: m } of meetingsWithBdr) {
          if (m.sentiment) {
            stats.bySentiment[m.sentiment] = (stats.bySentiment[m.sentiment] ?? 0) + 1;
          }
        }

        return stats;
      };

      // Calculate current period stats
      const currentStats = await calculateStats(startDate, endDate);

      logger.info(`Current stats: ${JSON.stringify(currentStats, null, 2)}`);

      // Calculate previous period stats if date range is provided
      let changes = undefined;
      if (startDate && endDate) {
        const periodDuration = endDate.getTime() - startDate.getTime();
        const prevStartDate = new Date(startDate.getTime() - periodDuration);
        const prevEndDate = new Date(startDate.getTime());

        const previousStats = await calculateStats(prevStartDate, prevEndDate);

        // Calculate percentage changes for all metrics
        changes = {
          totalMeetings: calculatePercentageChange(previousStats.totalMeetings, currentStats.totalMeetings),
          completed: calculatePercentageChange(previousStats.completed, currentStats.completed),
          scheduled: calculatePercentageChange(previousStats.scheduled, currentStats.scheduled),
          noShows: calculatePercentageChange(previousStats.noShows, currentStats.noShows),
          showRate: calculatePercentageChange(previousStats.showRate, currentStats.showRate),
        };
      }

      return {
        ...currentStats,
        changes,
      };
    }),

  /**
   * Update meeting fields including new tracking fields
   */
  updateMeeting: managerProcedure
    .input(
      z.object({
        id: z.string(),
        booked: z.date().optional(),
        alerts: z.array(z.object({
          type: z.string(),
          severity: z.enum(["info", "warning", "critical"]),
          message: z.string(),
          createdAt: z.date(),
        })).optional(),
        probability: z.number().min(0).max(100).optional(),
        suggestedActions: z.array(z.object({
          action: z.string(),
          priority: z.enum(["low", "medium", "high"]),
          dueDate: z.date().optional(),
        })).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, booked, alerts, probability, suggestedActions } = input;

      // Verify meeting exists and BDR is in manager's team
      const existingMeeting = await ctx.db
        .select()
        .from(meeting)
        .where(eq(meeting.id, id))
        .limit(1);

      if (existingMeeting.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      }

      const m = existingMeeting[0]!;
      const { getManagedTeamMemberIds } = await import("../helpers/team-context");
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);

      if (!managedBdrIds.includes(m.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only update meetings for BDRs in your team",
        });
      }

      // Prepare update data
      const updateData: Partial<typeof meeting.$inferSelect> = {};
      if (booked !== undefined) updateData.booked = booked;
      if (alerts !== undefined) updateData.alerts = JSON.stringify(alerts);
      if (probability !== undefined) updateData.probability = probability;
      if (suggestedActions !== undefined) updateData.suggestedActions = JSON.stringify(suggestedActions);

      // Update the meeting
      await ctx.db
        .update(meeting)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(eq(meeting.id, id));

      return { success: true };
    }),
  /**
   * Get transcript data for a meeting
   */
  getTranscriptData: managerProcedure
    .input(z.object({ meetingId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { isAdmin } = ctx;
      const { meetingId } = input;

      const [meetingRecord] = await ctx.db
        .select()
        .from(meeting)
        .where(eq(meeting.id, meetingId))
        .limit(1);

      if (!meetingRecord?.transcriptUrl) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transcript URL not found",
        });
      }

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!isAdmin && !managedBdrIds.includes(meetingRecord.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view transcript data for meetings in your team",
        });
      }

      // Fetch transcript data from recall.ai (server-side to avoid CORS)
      const response = await fetch(meetingRecord.transcriptUrl);

      // Check if URL has expired
      if (!response.ok) {
        const errorData = await response.json().catch(() => null) as { code?: string; detail?: string } | null;

        if (errorData?.code === "permission_denied" && errorData?.detail?.includes("Expired token")) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "TRANSCRIPT_URL_EXPIRED",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch transcript data",
        });
      }

      const rawTranscript = await response.json() as RecallTranscriptSegment[];
      const processed = processRecallTranscript(rawTranscript);
      const grouped = groupConsecutiveSpeakerSegments(processed);
      return grouped;
    }),

  /**
   * Refresh expired transcript URL by fetching a new one from Python backend
   */
  refreshTranscriptUrl: managerProcedure
    .input(z.object({ meetingId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { meetingId } = input;

      // Verify meeting exists and user has access
      const [meetingRecord] = await ctx.db
        .select()
        .from(meeting)
        .where(eq(meeting.id, meetingId))
        .limit(1);

      if (!meetingRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      }

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!managedBdrIds.includes(meetingRecord.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only refresh transcript URLs for meetings in your team",
        });
      }

      // check if the transcript ID is available in the transcriptData
      const transcriptData = safeJsonParse<TranscriptData>(meetingRecord.transcriptData, { transcript_id: "", bot_id: "" });
      if (!transcriptData.transcript_id) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transcript ID not found",
        });
      }

      // Call Python backend to refresh the URL
      try {
        const response = await fetch(`${env.PYTHON_BACKEND_URL}/api/transcript/refresh-url`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": env.PYTHON_BACKEND_API_KEY,
          },
          body: JSON.stringify({ meeting_id: meetingId }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Python backend error: ${errorText}`);
        }

        const result = await response.json() as {
          status: string;
          meeting_id: string;
          transcript_url: string;
          transcript_id: string;
          message: string;
        };

        logger.info(`Transcript URL refreshed for meeting ${meetingId}`);

        return {
          success: true,
          transcriptUrl: result.transcript_url,
          message: result.message,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        logger.error(`Failed to refresh transcript URL: ${errorMessage}`);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to refresh transcript URL: ${errorMessage}`,
        });
      }
    }),
  /**
   * Validate a recording URL by checking if it's accessible and returns video content
   */
  validateRecordingUrl: managerProcedure
    .input(z.object({ recordingUrl: z.string().url() }))
    .query(async ({ input }) => {
      const { recordingUrl } = input;

      try {
        const response = await fetch(recordingUrl, { 
          method: "HEAD",
          signal: AbortSignal.timeout(5000), // 5 second timeout
        });

        const contentType = response.headers.get("Content-Type");
        const isValid = response.ok && contentType?.startsWith("video/");

        return {
          valid: isValid,
          contentType: contentType ?? undefined,
          statusCode: response.status,
        };
      } catch (error) {
        logger.error(`Failed to validate recording URL: ${error instanceof Error ? error.message : String(error)}`);
        return {
          valid: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
  /**
   * Refresh expired recording URL by fetching a new one from Python backend
   */
  refreshRecordingUrl: managerProcedure
    .input(z.object({ meetingId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { meetingId } = input;

      // Verify meeting exists and user has access
      const [meetingRecord] = await ctx.db
        .select()
        .from(meeting)
        .where(eq(meeting.id, meetingId))
        .limit(1);

      if (!meetingRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Meeting not found",
        });
      }

      // Verify BDR is in manager's team
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!managedBdrIds.includes(meetingRecord.bdrId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only refresh recording URLs for meetings in your team",
        });
      }

      // Call Python backend to refresh the URL
      try {
        const response = await fetch(`${env.PYTHON_BACKEND_URL}/api/recording/refresh-url`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": env.PYTHON_BACKEND_API_KEY,
          },
          body: JSON.stringify({ meeting_id: meetingId }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Python backend error: ${errorText}`);
        }

        const result = await response.json() as {
          status: string;
          meeting_id: string;
          recording_url: string;
          recording_id: string;
          message: string;
        };

        logger.info(`Recording URL refreshed for meeting ${meetingId}`);

        return {
          success: true,
          recordingUrl: result.recording_url,
          message: result.message,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        logger.error(`Failed to refresh recording URL: ${errorMessage}`);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to refresh recording URL: ${errorMessage}`,
        });
      }
    }),
  /**
   * Trigger calendar sync for a BDR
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

