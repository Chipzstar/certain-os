import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AgentActionsDashboard } from "../../_components/agents/agent-actions-dashboard";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";

export default async function AgentsPage() {
  // Check if user is authenticated and is a manager
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Check if user manages any teams (is a BDM/Manager)
  const managedTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, session.user.id));

  const isManager = managedTeams.length > 0;
  const isAdmin = session.user.role === "admin";

  // Redirect non-managers to integrations page
  if (!isManager && !isAdmin) {
    redirect("/integrations");
  }

  // Calculate default date range (last 7 days)
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);

  // Prefetch unified actions and stats on the server
  // These match the default filters in the dashboard (all actions, 7 days, limit 100)
  await Promise.all([
    api.agents.getUnifiedActions({
      actionType: "all",
      startDate,
      endDate,
      limit: 100,
      offset: 0,
    }),
    api.agents.getAgentStats({
      days: 7,
    }),
  ]);

  return (
    <HydrateClient>
      <AgentActionsDashboard />
    </HydrateClient>
  );
}
