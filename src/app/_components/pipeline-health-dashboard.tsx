import {
  PipelineHealthKPISection,
  PipelineFunnelSection,
  AIHealthInsightsSection,
  AIRiskBreakdownSection,
} from "./pipeline-health";

export function PipelineHealthDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <PipelineHealthKPISection />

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

