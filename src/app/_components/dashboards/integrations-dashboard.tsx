import { IntegrationsKPISection, IntegrationsGrid, CalendarRecordingSection } from "../integrations";
import type { RouterOutputs } from "~/trpc/react";

interface IntegrationsDashboardProps {
  integrationsData: RouterOutputs['integrations']['getIntegrations'];
}

export function IntegrationsDashboard({ integrationsData }: IntegrationsDashboardProps) {
  return (
    <main className="relative min-h-screen w-full p-8">
      <IntegrationsKPISection integrationsData={integrationsData.integrations} />
      {!integrationsData.isManager && <CalendarRecordingSection />}
      <IntegrationsGrid _integrationsData={integrationsData} />
    </main>
  );
}

