import { IntegrationsKPISection, IntegrationsGrid } from "../integrations";
import type { IntegrationData } from "../integrations/types";

interface IntegrationsDashboardProps {
  integrationsData: IntegrationData;
}

export function IntegrationsDashboard({ integrationsData }: IntegrationsDashboardProps) {
  return (
    <main className="relative min-h-screen w-full p-8">
      <IntegrationsKPISection integrationsData={integrationsData} />
      <IntegrationsGrid integrationsData={integrationsData} />
    </main>
  );
}

