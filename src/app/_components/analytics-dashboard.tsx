"use client";

import { useState } from "react";
import {
  AnalyticsKPISection,
  CallStyleRadarSection,
  CallProficiencySection,
  EmailStyleRadarSection,
  EmailProficiencySection,
  ActivityOutcomesSection,
  AnalyticsChartDrawer,
} from "./analytics";

interface AnalyticsChartData {
  id: string;
  title: string;
  subtitle: string;
  aiAnalysis: string;
}

const chartData: AnalyticsChartData[] = [
  {
    id: "call-style-radar",
    title: "Call Style vs Best Performer",
    subtitle: "Detailed Analysis",
    aiAnalysis:
      "Team talk/listen ratio is 65:35 vs Best Performer's 50:50. AI suggests pausing after every 2-3 questions and mirroring phrasing.",
  },
  {
    id: "call-proficiency",
    title: "Call Proficiency Breakdown",
    subtitle: "Detailed Analysis",
    aiAnalysis:
      "Team excels in social engagement (75% vs 68%) but needs improvement in discovery calls (62% vs 85%) and opening techniques (10% vs 15%). Focus on strengthening discovery frameworks and initial engagement strategies.",
  },
  {
    id: "email-style-radar",
    title: "Email Style vs Best Performer",
    subtitle: "Detailed Analysis",
    aiAnalysis:
      "Email performance shows gaps in personalization (52% vs 80%) and follow-up consistency (58% vs 82%). Best performers excel at CTA strength (85% vs 68%). Recommend focusing on customizing content and implementing systematic follow-up cadences.",
  },
  {
    id: "email-proficiency",
    title: "Email Proficiency Breakdown",
    subtitle: "Detailed Analysis",
    aiAnalysis:
      "Open rates are strong at 48% but conversion metrics lag behind best performers. Reply rate (14% vs 28%) and positive response percentage (8% vs 20%) show significant opportunity. Meeting book rate needs improvement (6% vs 12%).",
  },
  {
    id: "activity-outcomes",
    title: "Activity vs Outcomes",
    subtitle: "Detailed Analysis",
    aiAnalysis:
      "Data shows that conversion rates improve with increased daily activity up to 10 calls/emails per day, then plateau. Best performers maintain consistent conversion rates around 20-25% regardless of volume, suggesting quality over quantity approach.",
  },
];

export function AnalyticsDashboard() {
  const [chartDrawerOpen, setChartDrawerOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState<AnalyticsChartData | null>(
    null,
  );

  function handleChartClick(chart: AnalyticsChartData) {
    setSelectedChart(chart);
    setChartDrawerOpen(true);
  }

  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <AnalyticsKPISection />

      <div className="mb-6 grid grid-cols-2 gap-6">
        <section id="call-style-radar">
          <CallStyleRadarSection
            onChartClick={() => handleChartClick(chartData[0]!)}
          />
        </section>

        <section id="call-proficiency">
          <CallProficiencySection
            onChartClick={() => handleChartClick(chartData[1]!)}
          />
        </section>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-6">
        <section id="email-style-radar">
          <EmailStyleRadarSection
            onChartClick={() => handleChartClick(chartData[2]!)}
          />
        </section>

        <section id="email-proficiency">
          <EmailProficiencySection
            onChartClick={() => handleChartClick(chartData[3]!)}
          />
        </section>
      </div>

      <section id="activity-outcomes">
        <ActivityOutcomesSection
          onChartClick={() => handleChartClick(chartData[4]!)}
        />
      </section>

      <AnalyticsChartDrawer
        open={chartDrawerOpen}
        onOpenChange={setChartDrawerOpen}
        data={selectedChart}
      />
    </main>
  );
}
  