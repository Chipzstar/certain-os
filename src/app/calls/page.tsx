import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { RepPerformanceDashboard, AICopilot } from "~/app/_components";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";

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

  // Fetch calls data on the server
  const [callsData, callStats, callInsights] = await Promise.all([
    api.calls.getCalls({
      limit: 50,
      offset: 0,
    }),
    api.calls.getCallStats({}),
    api.calls.getCallInsights({
      limit: 10,
      offset: 0,
    }),
  ]);

  return (
    <>
      <HydrateClient>
        <RepPerformanceDashboard
          calls={callsData}
          callStats={callStats}
          callInsights={callInsights.insights}
        />
      </HydrateClient>
      <AICopilot />
    </>
  );
}
