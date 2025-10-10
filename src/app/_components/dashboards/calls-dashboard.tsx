import {
  RepPerformanceKPISection,
  RepPerformanceTable,
  AICallInsightsSection,
} from "../calls";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function RepPerformanceDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <RepPerformanceKPISection />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="home" />
      </div>
      
      <RepPerformanceTable />
      <AICallInsightsSection />
    </main>
  );
}

