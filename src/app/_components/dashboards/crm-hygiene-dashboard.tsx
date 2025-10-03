import {
  CRMHygieneKPISection,
  HygieneIssuesTable,
  HygieneScoreTrend,
} from "../crm-hygiene";

export function CRMHygieneDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <CRMHygieneKPISection />
      <HygieneIssuesTable />
      <HygieneScoreTrend />
    </main>
  );
}

