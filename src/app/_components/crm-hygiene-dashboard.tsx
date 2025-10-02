import {
  CRMHygieneKPISection,
  HygieneIssuesTable,
  HygieneScoreTrend,
} from "./crm-hygiene";

export function CRMHygieneDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <CRMHygieneKPISection />
      <HygieneIssuesTable />
      <HygieneScoreTrend />
    </main>
  );
}

