import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { CallsDashboard, AICopilot } from "~/app/_components";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { DAY_IN_MS } from "../../../lib/constants";

export default async function CallsPage() {
  // Check if user is a BDM (manager)
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Check if user manages any teams (is a BDM)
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

  // Set default date range: last 30 days
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 30 * DAY_IN_MS);

  // Fetch calls data on the server
  const [callsData, callStats, callInsights, teamMembers] = await Promise.all([
    api.calls.getCalls({
      startDate,
      endDate,
      limit: 50,
      offset: 0,
    }),
    api.calls.getCallStats({
      startDate,
      endDate,
    }),
    api.calls.getCallInsights({
      limit: 10,
      offset: 0,
    }),
    api.teams.getTeamMembers(),
  ]);

  return (
    <>
      <HydrateClient>
        <CallsDashboard
          calls={callsData}
          teamMembers={teamMembers}
          initialCallStats={callStats}
          callInsights={callInsights.insights}
        />
      </HydrateClient>
      <AICopilot />
    </>
  );
}
