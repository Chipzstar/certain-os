import { WorkflowsDashboard } from "~/app/_components/workflows-dashboard";
import { DashboardSidebar } from "../_components/dashboard-sidebar";
import { AICopilot } from "../_components/AICopilot";

export default function WorkflowsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <WorkflowsDashboard />
      <AICopilot />
    </div>
  );
}

