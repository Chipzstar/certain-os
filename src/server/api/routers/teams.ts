import { inArray } from "drizzle-orm";
import { user } from "~/server/db/schema";
import { createTRPCRouter, managerProcedure } from "../trpc";
import { getManagedTeamMemberIds } from "../helpers/team-context";
import { z } from "zod";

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
});

