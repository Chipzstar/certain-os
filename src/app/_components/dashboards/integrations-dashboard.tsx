import { IntegrationsKPISection, IntegrationsGrid } from "../integrations";

export function IntegrationsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <IntegrationsKPISection />
      <IntegrationsGrid />
    </main>
  );
}

