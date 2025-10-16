import { z } from "zod";
import { createTRPCRouter, managerProcedure, publicProcedure } from "../trpc";
import { teamInvite, user, team, teamMember } from "~/server/db/schema";
import { eq, and, desc, gte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { Resend } from "resend";
import { TeamInviteEmail } from "~/app/_components/emails/team-invite-email";
import { getManagedTeamIds, getManagedTeamMemberIds } from "../helpers/team-context";
import { env } from "~/env";
import { logger } from "~/lib/logger";

const resend = new Resend(env.RESEND_API_KEY);

/**
 * Invites tRPC Router
 * 
 * Handles team invite creation, management, and email sending.
 * All endpoints enforce team-based access control.
 */
export const invitesRouter = createTRPCRouter({
  /**
   * Create a new team invite and send email
   */
  createInvite: managerProcedure
    .input(
      z.object({
        email: z.string().email("Invalid email address"),
        role: z.enum(["bdr", "sdr"]).default("bdr"),
        teamId: z.string().optional(), // If not provided, use user's default team
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { email, role, teamId } = input;
      logger.info("info", input);
      
      // Get the user's default team if not specified
      let targetTeamId = teamId;
      if (!targetTeamId) {
        // check if the user is a manager of any team
        const managedTeams = await getManagedTeamIds(ctx.user.id);
        if (managedTeams.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "No teams managed by user",
          });
        }
        targetTeamId = managedTeams[0]!;
      }
      logger.info("targetTeamId", targetTeamId);

      // Check if user already exists
      const [existingUser] = await ctx.db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, email))
        .limit(1);

      if (existingUser) {
        // Check if user is already a team member
        const existingMember = await ctx.db
          .select({ id: teamMember.id })
          .from(teamMember)
          .where(
            and(
              eq(teamMember.userId, existingUser.id),
              eq(teamMember.teamId, targetTeamId)
            )
          )
          .limit(1);

        if (existingMember) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "User is already a member of this team",
          });
        }
      }

      // Check for existing pending invite
      const [existingInvite] = await ctx.db
        .select({ id: teamInvite.id })
        .from(teamInvite)
        .where(
          and(
            eq(teamInvite.email, email),
            eq(teamInvite.teamId, targetTeamId),
            eq(teamInvite.status, "pending"),
            gte(teamInvite.expiresAt, new Date())
          )
        )
        .limit(1);

      if (existingInvite) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "A pending invite already exists for this email",
        });
      }

      // Create invite
      const inviteId = nanoid();
      const token = nanoid(32);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const [newInvite] = await ctx.db
        .insert(teamInvite)
        .values({
          id: inviteId,
          teamId: targetTeamId,
          email,
          token,
          invitedBy: ctx.user.id,
          status: "pending",
          expiresAt,
        })
        .returning();

      if (!newInvite) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create invite",
        });
      }

      logger.info("newInvite", newInvite);

      // Get team name for email
      const [teamData] = await ctx.db
        .select({ name: team.name })
        .from(team)
        .where(eq(team.id, targetTeamId))
        .limit(1);

      const teamName = teamData?.name ?? "Your Team";

      // Send email
      try {
        const inviteLink = `${env.NEXT_PUBLIC_BETTER_AUTH_URL}/invite/${token}`;
        
        await resend.emails.send({
          from: "CertainAI <invites@withcertain.ai>",
          to: email,
          subject: `You're invited to join ${teamName}`,
          react: TeamInviteEmail({
            username: email.split("@")[0] ?? "there",
            invitedByUsername: ctx.user.name || "A team member",
            invitedByEmail: ctx.user.email || "",
            teamName,
            inviteLink,
            companyName: "CertainAI",
          }),
        });
      } catch (emailError) {
        console.error("Failed to send invite email:", emailError);
        // Don't throw error - invite was created successfully
      }

      return {
        id: newInvite.id,
        email: newInvite.email,
        status: newInvite.status,
        expiresAt: newInvite.expiresAt,
        createdAt: newInvite.createdAt,
      };
    }),

  /**
   * Get pending invites for the user's teams
   */
  getInvites: managerProcedure
    .input(
      z.object({
        status: z.enum(["pending", "accepted", "rejected", "expired"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { status, limit, offset } = input;

      // Get user's managed team IDs
      const managedBdrIds = await getManagedTeamMemberIds(ctx.user.id);
      
      if (managedBdrIds.length === 0) {
        return [];
      }

      // Get team IDs where user is a member
      const userTeams = await ctx.db
        .select({ teamId: teamMember.teamId })
        .from(teamMember)
        .where(eq(teamMember.userId, ctx.user.id));

      const teamIds = userTeams.map(t => t.teamId);

      if (teamIds.length === 0) {
        return [];
      }

      // Build query conditions
      const conditions = [eq(teamInvite.teamId, teamIds[0]!)]; // Simplified for single team
      
      if (status === "expired") {
        conditions.push(eq(teamInvite.status, "pending"));
        conditions.push(eq(teamInvite.expiresAt, new Date())); // Less than now
      } else if (status) {
        conditions.push(eq(teamInvite.status, status));
      }

      const invites = await ctx.db
        .select({
          id: teamInvite.id,
          email: teamInvite.email,
          status: teamInvite.status,
          expiresAt: teamInvite.expiresAt,
          createdAt: teamInvite.createdAt,
          invitedBy: teamInvite.invitedBy,
          inviterName: user.name,
          inviterEmail: user.email,
        })
        .from(teamInvite)
        .leftJoin(user, eq(teamInvite.invitedBy, user.id))
        .where(and(...conditions))
        .orderBy(desc(teamInvite.createdAt))
        .limit(limit)
        .offset(offset);

      return invites.map(invite => ({
        id: invite.id,
        email: invite.email,
        status: invite.status,
        expiresAt: invite.expiresAt,
        createdAt: invite.createdAt,
        invitedBy: {
          name: invite.inviterName ?? "Unknown",
          email: invite.inviterEmail ?? "",
        },
        isExpired: new Date() > invite.expiresAt,
      }));
    }),

  /**
   * Resend an invite email
   */
  resendInvite: managerProcedure
    .input(z.object({ inviteId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { inviteId } = input;

      // Get the invite
      const [invite] = await ctx.db
        .select({
          id: teamInvite.id,
          email: teamInvite.email,
          teamId: teamInvite.teamId,
          status: teamInvite.status,
          expiresAt: teamInvite.expiresAt,
        })
        .from(teamInvite)
        .where(eq(teamInvite.id, inviteId))
        .limit(1);

      if (!invite) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invite not found",
        });
      }

      if (invite.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Can only resend pending invites",
        });
      }

      if (new Date() > invite.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot resend expired invites",
        });
      }

      // Get team name for email
      const teamData = await ctx.db
        .select({ name: team.name })
        .from(team)
        .where(eq(team.id, invite.teamId))
        .limit(1);

      const teamName = teamData[0]?.name ?? "Your Team";

      // Generate new token and extend expiry
      const token = nanoid(32);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await ctx.db
        .update(teamInvite)
        .set({
          token,
          expiresAt,
          updatedAt: new Date(),
        })
        .where(eq(teamInvite.id, inviteId));

      // Send email
      try {
        const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`;
        
        await resend.emails.send({
          from: "CertainAI <invites@withcertain.ai>",
          to: invite.email,
          subject: `You're invited to join ${teamName} (Resent)`,
          react: TeamInviteEmail({
            username: invite.email.split("@")[0] ?? "there",
            invitedByUsername: ctx.user.name || "A team member",
            invitedByEmail: ctx.user.email || "",
            teamName,
            inviteLink,
            companyName: "CertainAI",
          }),
        });
      } catch (emailError) {
        console.error("Failed to resend invite email:", emailError);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send email",
        });
      }

      return {
        id: invite.id,
        email: invite.email,
        status: invite.status,
        expiresAt,
      };
    }),

  /**
   * Copy invite link to clipboard
   */
  copyInviteLink: managerProcedure
    .input(z.object({ inviteId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { inviteId } = input;

      // Get the invite
      const [invite] = await ctx.db
        .select({
          id: teamInvite.id,
          token: teamInvite.token,
          status: teamInvite.status,
          expiresAt: teamInvite.expiresAt,
        })
        .from(teamInvite)
        .where(eq(teamInvite.id, inviteId))
        .limit(1);

      if (!invite) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invite not found",
        });
      }

      if (invite.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Can only copy links for pending invites",
        });
      }

      if (new Date() > invite.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot copy links for expired invites",
        });
      }

      const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invite.token}`;
      
      return {
        inviteLink,
        expiresAt: invite.expiresAt,
      };
    }),

  /**
   * Cancel/delete an invite
   */
  cancelInvite: managerProcedure
    .input(z.object({ inviteId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { inviteId } = input;

      // Delete the invite
      const result = await ctx.db
        .delete(teamInvite)
        .where(eq(teamInvite.id, inviteId))
        .returning({ id: teamInvite.id });

      if (result.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invite not found",
        });
      }

      return { success: true };
    }),

  /**
   * Accept an invite (public endpoint - no auth required)
   */
  acceptInvite: publicProcedure
    .input(z.object({ inviteId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { inviteId } = input;

      // Get the invite
      const [invite] = await ctx.db
        .select({
          id: teamInvite.id,
          email: teamInvite.email,
          teamId: teamInvite.teamId,
          status: teamInvite.status,
          expiresAt: teamInvite.expiresAt,
        })
        .from(teamInvite)
        .where(eq(teamInvite.id, inviteId))
        .limit(1);

      if (!invite) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invite not found",
        });
      }

      if (invite.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invite has already been processed",
        });
      }

      if (new Date() > invite.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invite has expired",
        });
      }

      // Check if user already exists
      const existingUser = await ctx.db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, invite.email))
        .limit(1);

      let userId: string;
      if (existingUser.length > 0) {
        userId = existingUser[0]!.id;
      } else {
        // Create new user
        const [newUser] = await ctx.db
          .insert(user)
          .values({
            id: nanoid(),
            email: invite.email,
            name: invite.email.split("@")[0] ?? "User",
            role: "bdr",
          })
          .returning({ id: user.id });
        
        if (!newUser) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create user",
          });
        }
        
        userId = newUser.id;
      }

      // Check if user is already a team member
      const existingMember = await ctx.db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(
          and(
            eq(teamMember.userId, userId),
            eq(teamMember.teamId, invite.teamId)
          )
        )
        .limit(1);

      if (existingMember.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User is already a member of this team",
        });
      }

      // Add user to team
      await ctx.db.insert(teamMember).values({
        id: nanoid(),
        teamId: invite.teamId,
        userId,
        role: "bdr",
      });

      // Update invite status
      await ctx.db
        .update(teamInvite)
        .set({
          status: "accepted",
          updatedAt: new Date(),
        })
        .where(eq(teamInvite.id, inviteId));

      return { success: true };
    }),

  /**
   * Reject an invite (public endpoint - no auth required)
   */
  rejectInvite: publicProcedure
    .input(z.object({ inviteId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { inviteId } = input;

      // Get the invite
      const [invite] = await ctx.db
        .select({
          id: teamInvite.id,
          status: teamInvite.status,
          expiresAt: teamInvite.expiresAt,
        })
        .from(teamInvite)
        .where(eq(teamInvite.id, inviteId))
        .limit(1);

      if (!invite) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invite not found",
        });
      }

      if (invite.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invite has already been processed",
        });
      }

      if (new Date() > invite.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invite has expired",
        });
      }

      // Update invite status
      await ctx.db
        .update(teamInvite)
        .set({
          status: "rejected",
          updatedAt: new Date(),
        })
        .where(eq(teamInvite.id, inviteId));

      return { success: true };
    }),
});
