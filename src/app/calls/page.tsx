import { DashboardSidebar, RepPerformanceDashboard, AICopilot } from "~/app/_components";

export default function RepPerformancePage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <RepPerformanceDashboard />
      <AICopilot />
    </div>
  );
}

