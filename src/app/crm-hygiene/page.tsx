import { DashboardSidebar, CRMHygieneDashboard, AICopilot } from "~/app/_components";

export default function CRMHygienePage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <CRMHygieneDashboard />
      <AICopilot />
    </div>
  );
}

