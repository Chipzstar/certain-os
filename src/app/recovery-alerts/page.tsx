import { RecoveryAlertsDashboard } from "~/app/_components/recovery-alerts-dashboard";
import { DashboardSidebar } from "../_components/dashboard-sidebar";
import { AICopilot } from "../_components/AICopilot";

export default function RecoveryAlertsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <RecoveryAlertsDashboard />
      <AICopilot />
    </div>
  );
}
