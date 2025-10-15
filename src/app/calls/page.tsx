import { RepPerformanceDashboard, AICopilot } from "~/app/_components";
import { api, HydrateClient } from "~/trpc/server";

export default async function CallsPage() {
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
          calls={callsData.calls}
          callStats={callStats}
          callInsights={callInsights.insights}
        />
      </HydrateClient>
      <AICopilot />
    </>
  );
}

