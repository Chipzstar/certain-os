import { DashboardSidebar, MainDashboard, AICopilot } from "./_components";

export default function Home() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <MainDashboard />
      <AICopilot />
    </div>
  );
}
