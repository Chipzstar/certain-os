import { DashboardSidebar, AgentsDashboard, AICopilot } from "../_components";

export default function AgentsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <AgentsDashboard />
      <AICopilot />
    </div>
  );
}

