import { DashboardSidebar, ForecastsDashboard, AICopilot } from "~/app/_components";

export default function ForecastsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <ForecastsDashboard />
      <AICopilot />
    </div>
  );
}

