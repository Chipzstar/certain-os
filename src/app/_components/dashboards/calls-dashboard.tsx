import {
  RepPerformanceKPISection,
  RepPerformanceTable,
  AICallInsightsSection,
} from "../calls";

export function RepPerformanceDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <RepPerformanceKPISection />
      <RepPerformanceTable />
      <AICallInsightsSection />
    </main>
  );
}

