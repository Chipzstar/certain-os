import { AICopilot } from "../_components/ai-copilot";
import { TeamsDashboard } from "../_components/dashboards/teams-dashboard";
import { api, HydrateClient } from "~/trpc/server";

export default async function TeamsPage() {
  // Fetch team members on the server
  const members = await api.teams.getTeamMembers();

  return (
    <>
      <HydrateClient>
        <TeamsDashboard members={members} />
      </HydrateClient>
      <AICopilot />
    </>
  );
}



