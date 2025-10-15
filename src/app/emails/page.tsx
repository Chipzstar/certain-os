import { EmailsDashboard, AICopilot } from "~/app/_components";
import { api, HydrateClient } from "~/trpc/server";

export default async function EmailsPage() {
  // Fetch emails data on the server
  const [conversationsData, emailStats, emailInsights] = await Promise.all([
    api.emails.getConversations({
      limit: 50,
      offset: 0,
    }),
    api.emails.getEmailStats({}),
    api.emails.getInsights({
      limit: 10,
      offset: 0,
    }),
  ]);

  return (
    <>
      <HydrateClient>
        <EmailsDashboard
          conversations={conversationsData.conversations}
          emailStats={emailStats}
          emailInsights={emailInsights.insights}
        />
      </HydrateClient>
      <AICopilot />
    </>
  );
}

