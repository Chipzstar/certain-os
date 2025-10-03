import { DashboardSidebar, IntegrationsDashboard, AICopilot } from "../_components";

export default function IntegrationsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <IntegrationsDashboard />
      <AICopilot />
    </div>
  );
}

