"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { AnalyticsKPIDrawer } from "./analytics-kpi-drawer";

interface AnalyticsKPIData {
  id: string;
  title: string;
  subtitle: string;
  value: string;
  aiAnalysis: string;
  topGaps?: {
    name: string;
    value: string;
    isWorse?: boolean;
  }[];
}

interface KPICardProps {
  title: string;
  value: string;
  maxValue: string;
  teamValue: string;
  teamLabel?: string;
  bestValue: string;
  bestLabel?: string;
  change: string;
  isPositive: boolean;
  onClick: () => void;
}

function AnalyticsKPICard({
  title,
  value,
  maxValue,
  teamValue,
  teamLabel = "Team",
  bestValue,
  bestLabel = "Best",
  change,
  isPositive,
  onClick,
}: KPICardProps) {
  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onClick}
    >
      <h3 className="mb-4 text-sm font-medium text-gray-500">{title}</h3>
      <div className="mb-4 flex items-end gap-1">
        <span className="text-4xl font-bold text-gray-900">{value}</span>
        <span className="mb-1 text-lg font-medium text-gray-400">
          {maxValue}
        </span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-md bg-green-50 px-3 py-2">
          <div className="text-xs font-medium text-gray-500">{teamLabel}</div>
          <div className="text-lg font-semibold text-gray-900">{teamValue}</div>
        </div>

        <div className="rounded-md bg-blue-50 px-3 py-2">
          <div className="text-xs font-medium text-gray-500">{bestLabel}</div>
          <div className="text-lg font-semibold text-gray-900">{bestValue}</div>
        </div>
      </div>

      <div className="text-xs text-gray-400">
        vs last month{" "}
        <span
          className={`font-semibold ${isPositive ? "text-green-600" : "text-red-600"}`}
        >
          {change}
        </span>
      </div>
    </CustomCard>
  );
}

const kpiData: AnalyticsKPIData[] = [
  {
    id: "call-effectiveness",
    title: "Call Effectiveness Score",
    subtitle: "Team vs Best Performer Analysis",
    value: "6.4 / 10 vs Best Performer's 8.9",
    aiAnalysis:
      "Team score = 6.4 / 10 vs Best Performer's 8.9. AI suggests reducing monologues and asking more discovery questions.",
    topGaps: [
      { name: "Question Rate", value: "-14" },
      { name: "Interactivity", value: "-11" },
      { name: "Filler Words", value: "+9 (worse)", isWorse: true },
    ],
  },
  {
    id: "call-conversion",
    title: "Call Conversion Ratio",
    subtitle: "Team vs Best Performer Analysis",
    value: "12% vs Best Performer's 24%",
    aiAnalysis:
      "Team conversion rate is 12% compared to the best performer's 24%. Focus on improving qualification questions and follow-up timing to increase conversion rates.",
  },
  {
    id: "email-response",
    title: "Email Response Rate",
    subtitle: "Team vs Best Performer Analysis",
    value: "14% vs Best Performer's 28%",
    aiAnalysis:
      "Email response rate is 14% versus the best performer's 28%. Recommend improving subject lines, personalization, and call-to-action clarity to boost engagement.",
  },
  {
    id: "engagement-quality",
    title: "Engagement Quality Index",
    subtitle: "Team vs Best Performer Analysis",
    value: "71 / 100 vs Best Performer's 92",
    aiAnalysis:
      "Engagement quality index is 71 out of 100 compared to best performer's 92. Focus on increasing interaction depth, response timeliness, and value-driven conversations.",
  },
];

export function AnalyticsKPISection() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedKPI, setSelectedKPI] = useState<AnalyticsKPIData | null>(null);

  function handleKPIClick(kpi: AnalyticsKPIData) {
    setSelectedKPI(kpi);
    setDrawerOpen(true);
  }

  return (
    <>
      <section className="mb-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <AnalyticsKPICard
            title="Call Effectiveness Score"
            value="6.4"
            maxValue="/ 10"
            teamValue="6.4"
            bestValue="8.9"
            change="+0.2"
            isPositive={true}
            onClick={() => handleKPIClick(kpiData[0]!)}
          />

          <AnalyticsKPICard
            title="Call Conversion Ratio"
            value="12%"
            maxValue=""
            teamValue="12%"
            bestValue="24%"
            change="-1.5%"
            isPositive={false}
            onClick={() => handleKPIClick(kpiData[1]!)}
          />

          <AnalyticsKPICard
            title="Email Response Rate"
            value="14%"
            maxValue=""
            teamValue="14%"
            bestValue="28%"
            change="+2.1%"
            isPositive={true}
            onClick={() => handleKPIClick(kpiData[2]!)}
          />

          <AnalyticsKPICard
            title="Engagement Quality Index"
            value="71"
            maxValue="/ 100"
            teamValue="71"
            bestValue="92"
            change="+5"
            isPositive={true}
            onClick={() => handleKPIClick(kpiData[3]!)}
          />
        </div>
      </section>

      <AnalyticsKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI}
      />
    </>
  );
}

