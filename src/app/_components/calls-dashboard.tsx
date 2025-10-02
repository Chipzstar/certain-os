import {
  RepPerformanceKPISection,
  RepPerformanceTable,
  AICallInsightsSection,
} from "./calls";

export function RepPerformanceDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <RepPerformanceKPISection />
      <RepPerformanceTable />
      <AICallInsightsSection />
    </main>
  );
}

