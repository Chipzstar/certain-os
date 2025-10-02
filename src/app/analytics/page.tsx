import {
  DashboardSidebar,
  AnalyticsDashboard,
  AICopilot,
} from "~/app/_components";

export default function AnalyticsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <AnalyticsDashboard />
      <AICopilot />
    </div>
  );
}

