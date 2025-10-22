import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "~/lib/auth";
import { api, HydrateClient } from "~/trpc/server";
import { AICopilot, IntegrationsDashboard } from "../../_components";

export default async function IntegrationsPage() {
  // Check authentication
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch integrations data on the server for better performance
  // This eliminates client-side loading states and reduces initial bundle size
  const integrationsData = await api.integrations.getIntegrations();

  return (
    <>
      <HydrateClient>
        <IntegrationsDashboard integrationsData={integrationsData} />
      </HydrateClient>
      <AICopilot />
    </>
  );
}

