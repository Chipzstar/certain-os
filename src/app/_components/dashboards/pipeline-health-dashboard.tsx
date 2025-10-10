import {
  PipelineHealthKPISection,
  PipelineFunnelSection,
  AIHealthInsightsSection,
  AIRiskBreakdownSection,
} from "../pipeline-health";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function PipelineHealthDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <PipelineHealthKPISection />

      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="pipeline" />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-6">
        <section id="pipeline-funnel-section">
          <PipelineFunnelSection />
        </section>

        <section id="ai-health-insights">
          <AIHealthInsightsSection />
        </section>
      </div>

      <AIRiskBreakdownSection />
    </main>
  );
}

