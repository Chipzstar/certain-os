import { IntegrationsKPISection, IntegrationsGrid } from "./integrations";

export function IntegrationsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <IntegrationsKPISection />
      <IntegrationsGrid />
    </main>
  );
}

