"use client";

import {
  RecoveryKPISection,
  AlertFeedSection,
  RecoveryImpactSection,
} from "./recovery-alerts";

export function RecoveryAlertsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <RecoveryKPISection />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AlertFeedSection />
        </div>
        <div className="lg:col-span-1">
          <RecoveryImpactSection />
        </div>
      </div>
    </main>
  );
}

