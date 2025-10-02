import {
  ForecastKPISection,
  ForecastTimelineSection,
  AIForecastInsightsSection,
  ForecastBreakdownSection,
} from "./forecasts";

export function ForecastsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <ForecastKPISection />
      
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

