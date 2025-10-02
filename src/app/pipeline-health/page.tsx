import { DashboardSidebar, PipelineHealthDashboard, AICopilot } from "~/app/_components";

export default function PipelineHealthPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <PipelineHealthDashboard />
      <AICopilot />
    </div>
  );
}

