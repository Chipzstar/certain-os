"use client";

import {
  RecoveryKPISection,
  AlertFeedSection,
  RecoveryImpactSection,
} from "../recovery-alerts";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function RecoveryAlertsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <RecoveryKPISection />

      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="deals" />
      </div>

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

