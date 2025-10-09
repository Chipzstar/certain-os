import {
  CRMHygieneKPISection,
  HygieneIssuesTable,
  HygieneScoreTrend,
} from "../crm-hygiene";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function CRMHygieneDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <CRMHygieneKPISection />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog />
      </div>
      
      <HygieneIssuesTable />
      <HygieneScoreTrend />
    </main>
  );
}

