import {
  RepPerformanceKPISection,
  RepPerformanceTable,
  AICallInsightsSection,
} from "../calls";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

import { type RouterOutputs } from "~/trpc/react";

type Calls = RouterOutputs["calls"]["getCalls"]["calls"];
type CallStats = RouterOutputs["calls"]["getCallStats"];
type CallInsights = RouterOutputs["calls"]["getCallInsights"]["insights"];

interface RepPerformanceDashboardProps {
  calls: Calls;
  callStats: CallStats;
  callInsights: CallInsights;
}

export function RepPerformanceDashboard({ calls, callStats, callInsights }: RepPerformanceDashboardProps) {
  return (
    <main className="relative min-h-screen w-full p-8">
      <RepPerformanceKPISection callStats={callStats} />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="home" />
      </div>
      
      <RepPerformanceTable calls={calls} />
      <AICallInsightsSection insights={callInsights} />
    </main>
  );
}

