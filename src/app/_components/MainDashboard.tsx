import { KPISection, ChartsSection, CRMHygieneSection } from "./dashboard";

export function MainDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <KPISection />
      <ChartsSection />
      <CRMHygieneSection />
    </main>
  );
}

