import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { briefPreferences } from "~/server/db/schema";
import { createTRPCRouter, protectedProcedure } from "../trpc";

/**
 * Brief Preferences tRPC Router
 * 
 * Manages user and team preferences for meeting brief delivery timing and notifications.
 * User preferences override team preferences.
 */
export const briefPreferencesRouter = createTRPCRouter({
  /**
   * Get brief preferences for current user or team
   * Checks user preferences first, then falls back to team preferences, then defaults
   */
  get: protectedProcedure
    .input(
      z.object({
        teamId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const { teamId } = input;

      // Try user preferences first
      const userPrefs = await ctx.db.query.briefPreferences.findFirst({
        where: eq(briefPreferences.userId, userId),
        orderBy: desc(briefPreferences.createdAt),
      });

      if (userPrefs) {
        return {
          id: userPrefs.id,
          userId: userPrefs.userId,
          teamId: userPrefs.teamId,
          deliveryTimingMinutes: userPrefs.deliveryTimingMinutes,
          enableSlackNotification: userPrefs.enableSlackNotification,
          enableEmailNotification: userPrefs.enableEmailNotification,
          scope: "user" as const,
        };
      }

      // Fall back to team preferences
      if (teamId) {
        const teamPrefs = await ctx.db.query.briefPreferences.findFirst({
          where: eq(briefPreferences.teamId, teamId),
          orderBy: desc(briefPreferences.createdAt),
        });

        if (teamPrefs) {
          return {
            id: teamPrefs.id,
            userId: teamPrefs.userId,
            teamId: teamPrefs.teamId,
            deliveryTimingMinutes: teamPrefs.deliveryTimingMinutes,
            enableSlackNotification: teamPrefs.enableSlackNotification,
            enableEmailNotification: teamPrefs.enableEmailNotification,
            scope: "team" as const,
          };
        }
      }

      // Return default preferences
      return {
        id: null,
        userId,
        teamId: teamId ?? null,
        deliveryTimingMinutes: 60,
        enableSlackNotification: true,
        enableEmailNotification: false,
        scope: "default" as const,
      };
    }),

  /**
   * Update brief preferences for current user or team
   * Creates new preferences if they don't exist, otherwise updates existing
   */
  update: protectedProcedure
    .input(
      z.object({
        teamId: z.string().optional(),
        deliveryTimingMinutes: z.number().min(10).max(120),
        enableSlackNotification: z.boolean(),
        enableEmailNotification: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const { teamId, deliveryTimingMinutes, enableSlackNotification, enableEmailNotification } = input;

      // Check if preferences already exist for user
      const existingUserPrefs = await ctx.db.query.briefPreferences.findFirst({
        where: eq(briefPreferences.userId, userId),
        orderBy: desc(briefPreferences.createdAt),
      });

      if (existingUserPrefs) {
        // Update existing user preferences
        const [updated] = await ctx.db
          .update(briefPreferences)
          .set({
            deliveryTimingMinutes,
            enableSlackNotification,
            enableEmailNotification,
            updatedAt: new Date(),
          })
          .where(eq(briefPreferences.id, existingUserPrefs.id))
          .returning();

        if (!updated) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update preferences",
          });
        }

        return {
          id: updated.id,
          userId: updated.userId,
          teamId: updated.teamId,
          deliveryTimingMinutes: updated.deliveryTimingMinutes,
          enableSlackNotification: updated.enableSlackNotification,
          enableEmailNotification: updated.enableEmailNotification,
        };
      }

      // Create new preferences
      const [created] = await ctx.db
        .insert(briefPreferences)
        .values({
          id: crypto.randomUUID(),
          userId,
          teamId: teamId ?? null,
          deliveryTimingMinutes,
          enableSlackNotification,
          enableEmailNotification,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      if (!created) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create preferences",
        });
      }

      return {
        id: created.id,
        userId: created.userId,
        teamId: created.teamId,
        deliveryTimingMinutes: created.deliveryTimingMinutes,
        enableSlackNotification: created.enableSlackNotification,
        enableEmailNotification: created.enableEmailNotification,
      };
    }),

  /**
   * Reset brief preferences to defaults
   * Deletes existing user preferences, causing system to use team or default values
   */
  reset: protectedProcedure
    .input(
      z.object({
        teamId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Delete user preferences
      const deleted = await ctx.db
        .delete(briefPreferences)
        .where(eq(briefPreferences.userId, userId))
        .returning();

      return {
        success: true,
        deletedCount: deleted.length,
        message: `Preferences reset to defaults (${deleted.length} records deleted)`,
      };
    }),
});

