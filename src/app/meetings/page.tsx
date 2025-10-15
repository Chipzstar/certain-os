import { MeetingsDashboard, AICopilot } from "../_components";
import { api, HydrateClient } from "~/trpc/server";

export default async function MeetingsPage() {
  // Fetch meetings data on the server
  const [meetingsData, meetingStats] = await Promise.all([
    api.meetings.getMeetings({
      limit: 50,
      offset: 0,
    }),
    api.meetings.getMeetingStats({}),
  ]);

  return (
    <>
      <HydrateClient>
        <MeetingsDashboard 
          meetings={meetingsData.meetings}
          meetingStats={meetingStats}
        />
      </HydrateClient>
      <AICopilot />
    </>
  );
}

