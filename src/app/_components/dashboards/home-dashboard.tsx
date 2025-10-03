import { KPISection, ChartsSection, CRMHygieneSection } from "../home";

export function MainDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <KPISection />
      <ChartsSection />
      <CRMHygieneSection />
    </main>
  );
}

