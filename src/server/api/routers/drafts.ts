import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { env } from "~/env";
import { safeJsonParse } from "~/lib/utils";
import {
    draftSettings,
    emailDraft,
    team,
    user
} from "~/server/db/schema";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { createTRPCRouter, managerProcedure, protectedProcedure } from "../trpc";

/**
 * Drafts tRPC Router
 *
 * Manages email draft settings, generation, and viewing.
 * All endpoints enforce team-based access control.
 */
export const draftsRouter = createTRPCRouter({
  // Settings endpoints (BDM configuration)
  getTeamDraftSettings: managerProcedure
    .input(z.object({ teamId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify user manages this team
    //   const managedTeamIds = await getManagedTeamMemberIds(ctx.user.id);
      const teamData = await ctx.db
        .select()
        .from(team)
        .where(eq(team.id, input.teamId))
        .limit(1);

      if (teamData.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Team not found",
        });
      }

      // Check if user manages this team
      const userTeamIds = await ctx.db
        .select({ teamId: team.id })
        .from(team)
        .where(eq(team.managerId, ctx.user.id));

      if (!userTeamIds.some((t) => t.teamId === input.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view settings for teams you manage",
        });
      }

      // Fetch team-wide draft settings (where bdrId IS NULL)
      const [settings] = await ctx.db
        .select()
        .from(draftSettings)
        .where(
          and(
            eq(draftSettings.teamId, input.teamId),
            isNull(draftSettings.bdrId)
          )
        )
        .limit(1);

      if (!settings) {
        // Return defaults
        return {
          id: null,
          teamId: input.teamId,
          bdrId: null,
          enabled: true,
          autoSyncToGmail: true,
          sendSlackNotification: true,
          draftAfterIncomingEmail: true,
          draftAfterCall: true,
          draftAfterMeeting: true,
          minConfidenceForProspect: 0.7,
          excludedIntents: [],
          requireAccountMapping: false,
          writingStyleAnalyzed: false,
          writingStyleSampleCount: 0,
          writingStyleUpdatedAt: null,
          writingStyleProfile: null,
          draftDelayMinutes: 5,
        };
      }

      return {
        ...settings,
        excludedIntents: safeJsonParse<string[]>(settings.excludedIntents, []),
      };
    }),

  updateTeamDraftSettings: managerProcedure
    .input(
      z.object({
        teamId: z.string(),
        enabled: z.boolean().optional(),
        autoSyncToGmail: z.boolean().optional(),
        sendSlackNotification: z.boolean().optional(),
        draftAfterIncomingEmail: z.boolean().optional(),
        draftAfterCall: z.boolean().optional(),
        draftAfterMeeting: z.boolean().optional(),
        minConfidenceForProspect: z.number().min(0).max(1).optional(),
        excludedIntents: z.array(z.string()).optional(),
        requireAccountMapping: z.boolean().optional(),
        draftDelayMinutes: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify user manages this team
      const userTeamIds = await ctx.db
        .select({ teamId: team.id })
        .from(team)
        .where(eq(team.managerId, ctx.user.id));

      if (!userTeamIds.some((t) => t.teamId === input.teamId)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only update settings for teams you manage",
        });
      }

      // Check if team settings exist
      const existing = await ctx.db
        .select()
        .from(draftSettings)
        .where(
          and(
            eq(draftSettings.teamId, input.teamId),
            isNull(draftSettings.bdrId)
          )
        )
        .limit(1);

      const {
        teamId,
        excludedIntents,
        ...updateData
      } = input;

      if (existing.length > 0) {
        // Update existing
        await ctx.db
          .update(draftSettings)
          .set({
            ...updateData,
            excludedIntents: excludedIntents
              ? JSON.stringify(excludedIntents)
              : undefined,
            updatedAt: new Date(),
          })
          .where(eq(draftSettings.id, existing[0]!.id));
      } else {
        // Create new
        await ctx.db.insert(draftSettings).values({
          id: crypto.randomUUID(),
          teamId,
          bdrId: null,
          enabled: updateData.enabled ?? true,
          autoSyncToGmail: updateData.autoSyncToGmail ?? true,
          sendSlackNotification: updateData.sendSlackNotification ?? true,
          draftAfterIncomingEmail: updateData.draftAfterIncomingEmail ?? true,
          draftAfterCall: updateData.draftAfterCall ?? true,
          draftAfterMeeting: updateData.draftAfterMeeting ?? true,
          minConfidenceForProspect: updateData.minConfidenceForProspect ?? 0.7,
          excludedIntents: excludedIntents
            ? JSON.stringify(excludedIntents)
            : null,
          requireAccountMapping: updateData.requireAccountMapping ?? false,
          draftDelayMinutes: updateData.draftDelayMinutes ?? 5,
        });
      }

      return { success: true };
    }),

  getBdrDraftSettings: protectedProcedure
    .input(z.object({ bdrId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify user can access this BDR's settings
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!managedBdrIds.includes(input.bdrId) && ctx.user.id !== input.bdrId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view settings for BDRs in your team or yourself",
        });
      }

      // Get BDR's team
      const bdrData = await ctx.db
        .select({ teamId: team.id })
        .from(user)
        .innerJoin(team, eq(user.id, team.managerId))
        .where(eq(user.id, input.bdrId))
        .limit(1);

      if (bdrData.length === 0) {
        // Try to get team from team_member
        const teamMember = await ctx.db
          .select()
          .from(team)
          .where(eq(team.id, input.bdrId))
          .limit(1);

        if (teamMember.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "BDR not found",
          });
        }
      }

      // Fetch BDR-specific settings or team default
      const [bdrSettings] = await ctx.db
        .select()
        .from(draftSettings)
        .where(
          and(
            eq(draftSettings.bdrId, input.bdrId),
            eq(draftSettings.teamId, bdrData[0]!.teamId)
          )
        )
        .limit(1);

      if (bdrSettings) {
        return {
          ...bdrSettings,
          excludedIntents: safeJsonParse<string[]>(bdrSettings.excludedIntents, []),
        };
      }

      // Fall back to team default
      const [teamSettings] = await ctx.db
        .select()
        .from(draftSettings)
        .where(
          and(
            eq(draftSettings.teamId, bdrData[0]!.teamId),
            isNull(draftSettings.bdrId)
          )
        )
        .limit(1);

      if (teamSettings) {
        return {
          ...teamSettings,
          excludedIntents: safeJsonParse<string[]>(teamSettings.excludedIntents, []),
        };
      }

      // Return defaults
      return {
        id: null,
        teamId: bdrData[0]!.teamId,
        bdrId: input.bdrId,
        enabled: true,
        autoSyncToGmail: true,
        sendSlackNotification: true,
        draftAfterIncomingEmail: true,
        draftAfterCall: true,
        draftAfterMeeting: true,
        minConfidenceForProspect: 0.7,
        excludedIntents: [],
        requireAccountMapping: false,
        writingStyleAnalyzed: false,
        writingStyleSampleCount: 0,
        writingStyleUpdatedAt: null,
        writingStyleProfile: null,
        draftDelayMinutes: 5,
      };
    }),

  // Writing style analysis
  analyzeWritingStyle: protectedProcedure
    .input(z.object({ bdrId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify user can trigger analysis for this BDR
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!managedBdrIds.includes(input.bdrId) && ctx.user.id !== input.bdrId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only trigger analysis for BDRs in your team or yourself",
        });
      }

      // Call Python backend to trigger analysis
      const response = await fetch(
        `${env.PYTHON_BACKEND_URL}/api/bdrs/${input.bdrId}/analyze-writing-style`,
        {
          method: "POST",
          headers: {
            "X-API-Key": env.PYTHON_BACKEND_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to trigger writing style analysis",
        });
      }

      return { success: true, message: "Writing style analysis started" };
    }),

  // Draft management
  listBdrDrafts: protectedProcedure
    .input(
      z.object({
        bdrId: z.string(),
        status: z
          .enum([
            "pending",
            "synced_to_gmail",
            "sent",
            "archived",
            "deleted",
          ])
          .optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      // Verify user can access this BDR's drafts
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (!managedBdrIds.includes(input.bdrId) && ctx.user.id !== input.bdrId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view drafts for BDRs in your team or yourself",
        });
      }

      // Build where conditions
      const conditions = [eq(emailDraft.bdrId, input.bdrId)];

      if (input.status) {
        conditions.push(eq(emailDraft.status, input.status));
      }

      // Fetch drafts
      const drafts = await ctx.db
        .select({
          draft: emailDraft,
          bdr: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        })
        .from(emailDraft)
        .innerJoin(user, eq(emailDraft.bdrId, user.id))
        .where(and(...conditions))
        .orderBy(desc(emailDraft.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return drafts.map((d) => ({
        ...d.draft,
        bdr: d.bdr,
      }));
    }),

  getDraftDetail: protectedProcedure
    .input(z.object({ draftId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Fetch draft
      const drafts = await ctx.db
        .select({
          draft: emailDraft,
          bdr: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        })
        .from(emailDraft)
        .innerJoin(user, eq(emailDraft.bdrId, user.id))
        .where(eq(emailDraft.id, input.draftId))
        .limit(1);

      if (drafts.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Draft not found",
        });
      }

      const draft = drafts[0]!;

      // Verify user has access
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (
        !managedBdrIds.includes(draft.draft.bdrId) &&
        ctx.user.id !== draft.draft.bdrId
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view drafts for BDRs in your team or yourself",
        });
      }

      return {
        ...draft.draft,
        bdr: draft.bdr,
      };
    }),

  syncDraftToGmail: protectedProcedure
    .input(z.object({ draftId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify user owns this draft
      const draft = await ctx.db
        .select()
        .from(emailDraft)
        .where(eq(emailDraft.id, input.draftId))
        .limit(1);

      if (draft.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Draft not found",
        });
      }

      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      if (
        !managedBdrIds.includes(draft[0]!.bdrId) &&
        ctx.user.id !== draft[0]!.bdrId
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only sync drafts for BDRs in your team or yourself",
        });
      }

      // Call Python backend to sync draft to Gmail
      const response = await fetch(
        `${env.PYTHON_BACKEND_URL}/api/drafts/${input.draftId}/sync-to-gmail`,
        {
          method: "POST",
          headers: {
            "X-API-Key": env.PYTHON_BACKEND_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to sync draft to Gmail",
        });
      }

      return { success: true };
    }),

  // Manual draft generation
  generateDraftForEmail: protectedProcedure
    .input(z.object({ messageId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Call Python backend to generate draft for specific email
      const response = await fetch(
        `${env.PYTHON_BACKEND_URL}/api/emails/${input.messageId}/generate-draft`,
        {
          method: "POST",
          headers: {
            "X-API-Key": env.PYTHON_BACKEND_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate draft",
        });
      }

      const data = (await response.json()) as { draft_id: string };
      return { success: true, draftId: data.draft_id };
    }),
});

