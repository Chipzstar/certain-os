import { team } from "~/server/db/schema";
import { AICopilot } from "../../_components/ai-copilot";
import { TeamsDashboard } from "../../_components/dashboards/teams-dashboard";
import { api, HydrateClient } from "~/trpc/server";
import { redirect } from "next/navigation";
import { db } from "~/server/db";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { eq } from "drizzle-orm";
import { logger } from "~/lib/logger";

export default async function TeamsPage() {
  // Check if user manages any teams (is a BDM)
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const managedTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, session.user.id));

  const isManager = managedTeams.length > 0;
  const isAdmin = session.user.role === "admin";

  // Redirect non-BDMs to integrations page
  if (!isManager && !isAdmin) {
    redirect("/integrations");
  }
  // Fetch team members on the server
  const members = await api.teams.getTeamMembers();

  //Fetch invites data
  const invites = await api.invites.getInvites({
    status: "pending",
    limit: 100,
  });

  // logger.info("Members:", members);
  logger.info("Invites:", invites);


  return (
    <>
      <HydrateClient>
        <TeamsDashboard members={members} invites={invites} />
      </HydrateClient>
      <AICopilot />
    </>
  );
}



