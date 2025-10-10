import {
  CRMHygieneKPISection,
  HygieneIssuesTable,
  HygieneScoreTrend,
  AICRMHygieneInsightsSection,
} from "../crm-hygiene";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function CRMHygieneDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <CRMHygieneKPISection />

      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="deals" />
      </div>
      <div className="mb-6 grid grid-cols-2 gap-6">
        <section id="hygiene-score-trend">
          <HygieneScoreTrend />
        </section>
        <section id="ai-crm-hygiene-insights">
          <AICRMHygieneInsightsSection />
        </section>
      </div>
      <HygieneIssuesTable />
    </main>
  );
}
