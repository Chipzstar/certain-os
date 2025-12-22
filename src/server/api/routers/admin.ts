import { eq, and, notInArray } from "drizzle-orm";
import { user, team, teamMember } from "~/server/db/schema";
import { createTRPCRouter, protectedProcedure, managerProcedure } from "../trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { randomUUID } from "crypto";
import { auth } from "~/lib/auth";
import { headers } from "next/headers";
// import { nanoid } from "better-auth";

/**
 * Admin tRPC Router
 * 
 * Admin-only endpoints for user and team management.
 * Requires admin role.
 */
export const adminRouter = createTRPCRouter({
  /**
   * Get all teams for admin selection
   */
  getAllTeams: protectedProcedure
    .output(
      z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          managerId: z.string(),
          managerName: z.string(),
        })
      )
    )
    .query(async ({ ctx }) => {
      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin privileges required",
        });
      }

      const teams = await ctx.db
        .select({
          id: team.id,
          name: team.name,
          managerId: team.managerId,
          managerName: user.name,
        })
        .from(team)
        .leftJoin(user, eq(team.managerId, user.id));

      return teams.map((team) => ({
        id: team.id,
        name: team.name,
        managerId: team.managerId,
        managerName: team.managerName ?? "Unknown",
      }));
    }),

  /**
   * Get users who are not part of any team (not managers and not team members)
   */
  getUsersWithoutTeams: managerProcedure
    .query(async ({ ctx }) => {
      // Get all user IDs who are managers
      const managerIds = await ctx.db
        .select({ userId: team.managerId })
        .from(team);

      // Get all user IDs who are team members
      const memberIds = await ctx.db
        .select({ userId: teamMember.userId })
        .from(teamMember);

      // Combine and get unique IDs
      const allTeamUserIds = [
        ...new Set([
          ...managerIds.map((m) => m.userId),
          ...memberIds.map((m) => m.userId),
        ]),
      ];

      // logger.debug("allTeamUserIds", allTeamUserIds);

      // If all users are in teams, return empty array
      if (allTeamUserIds.length === 0) {
        // Get all users
        const allUsers = await ctx.db
          .select({
            id: user.id,
            name: user.name,
            email: user.email,
          })
          .from(user)

        return allUsers;
      }

      // Get users who are not in any team
      const usersWithoutTeams = await ctx.db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
        })
        .from(user)
        .where(notInArray(user.id, allTeamUserIds));

      return usersWithoutTeams;
    }),

  /**
   * Create a new team with a user as manager
   */
  createTeamWithManager: protectedProcedure
    .input(
      z.object({
        teamName: z.string().min(1, "Team name is required"),
        managerId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin privileges required",
        });
      }

      // Verify the manager exists
      const manager = await ctx.db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, input.managerId))
        .limit(1);

      if (manager.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Manager user not found",
        });
      }

      // Check if user is already a manager of another team
      const existingManager = await ctx.db
        .select({ id: team.id })
        .from(team)
        .where(eq(team.managerId, input.managerId))
        .limit(1);

      if (existingManager.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User is already a manager of another team",
        });
      }

      // Check if user is already a team member
      const existingMember = await ctx.db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(eq(teamMember.userId, input.managerId))
        .limit(1);

      if (existingMember.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User is already a member of a team",
        });
      }

      // Create the team
      const teamId = randomUUID();
      await ctx.db.insert(team).values({
        id: teamId,
        name: input.teamName,
        managerId: input.managerId,
      });

      return {
        id: teamId,
        name: input.teamName,
        managerId: input.managerId,
      };
    }),

  /**
   * Add a user to an existing team as a member
   */
  addUserToTeam: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        teamId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin privileges required",
        });
      }

      // Verify the user and team exist
      const [userExists, teamExists] = await Promise.all([
        ctx.db.select({ id: user.id }).from(user).where(eq(user.id, input.userId)).limit(1),
        ctx.db.select({ id: team.id }).from(team).where(eq(team.id, input.teamId)).limit(1),
      ]);

      if (userExists.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      if (teamExists.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Team not found",
        });
      }

      // Check if user is already a member of this team
      const existingMembership = await ctx.db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(and(eq(teamMember.userId, input.userId), eq(teamMember.teamId, input.teamId)))
        .limit(1);

      if (existingMembership.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User is already a member of this team",
        });
      }

      // Add user to team as BDR (default role)
      const memberId = randomUUID();
      await ctx.db.insert(teamMember).values({
        id: memberId,
        teamId: input.teamId,
        userId: input.userId,
        role: "bdr",
      });

      return {
        id: memberId,
        teamId: input.teamId,
        userId: input.userId,
        role: "bdr",
      };
    }),

  /**
   * Remove a user from the system
   */
  removeUser: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin privileges required",
        });
      }

      // Prevent admin from deleting themselves
      if (ctx.user.id === input.userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot delete your own account",
        });
      }

      // Verify the user exists
      const userToDelete = await ctx.db
        .select({ id: user.id, email: user.email, name: user.name })
        .from(user)
        .where(eq(user.id, input.userId))
        .limit(1);

      if (userToDelete.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Remove user from all teams first
      await ctx.db.delete(teamMember).where(eq(teamMember.userId, input.userId));

      // Delete the user (this will cascade to sessions and accounts)
      await auth.api.removeUser({ body: { userId: input.userId }, headers: await headers() });

      return {
        success: true,
        deletedUser: userToDelete[0],
      };
    }),
});
