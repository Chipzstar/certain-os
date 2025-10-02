import {
  RepPerformanceKPISection,
  RepPerformanceTable,
  AICallInsightsSection,
} from "./rep-performance";

export function RepPerformanceDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <RepPerformanceKPISection />
      <RepPerformanceTable />
      <AICallInsightsSection />
    </main>
  );
}

