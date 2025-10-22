import { eq, inArray } from "drizzle-orm";
import { teamMember, user } from "~/server/db/schema";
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
    const deleted = await ctx.db.delete(teamMember).where(eq(teamMember.userId, input.memberId));
    if (deleted.length === 0) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Member not found",
      });
    }
    return { success: true, memberId: input.memberId };
  }),
});

