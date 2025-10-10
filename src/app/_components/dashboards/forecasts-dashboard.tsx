import {
  ForecastKPISection,
  ForecastTimelineSection,
  AIForecastInsightsSection,
  ForecastBreakdownSection,
} from "../forecasts";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function ForecastsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <ForecastKPISection />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="forecasts" />
      </div>
      
      <div className="mb-8 grid grid-cols-2 gap-8">
        <section id="forecast-timeline">
          <ForecastTimelineSection />
        </section>

        <section id="ai-forecast-insights">
          <AIForecastInsightsSection />
        </section>
      </div>

      <ForecastBreakdownSection />
    </main>
  );
}

