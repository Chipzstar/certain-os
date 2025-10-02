import { DashboardSidebar, MeetingsDashboard, AICopilot } from "../_components";

export default function MeetingsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <MeetingsDashboard />
      <AICopilot />
    </div>
  );
}

