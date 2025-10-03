"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { KPIDrawer } from "./home-kpi-drawer";

interface KPIData {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  subtitle: string;
  trend: {
    description: string;
  };
  aiInsights: string;
}

const kpiData: KPIData[] = [
  {
    title: "Discovery → SQL Conversion",
    value: "73%",
    change: "+2.1%",
    changeType: "positive",
    subtitle: "vs last 30 days",
    trend: {
      description:
        "Steady upward trend over the last 30 days with a notable spike after process improvements.",
    },
    aiInsights:
      "Your conversion rate has improved due to better qualification criteria implemented in Week 6. The AI detected that discovery calls lasting 35+ minutes have 85% higher conversion rates.",
  },
  {
    title: "Forecast Confidence Score",
    value: "78%",
    change: "-1.5%",
    changeType: "negative",
    subtitle: "vs manager commit",
    trend: {
      description:
        "Slight decline in forecast accuracy compared to manager commits, indicating potential pipeline risk.",
    },
    aiInsights:
      "The forecast confidence has decreased slightly due to several deals slipping in the current quarter. AI suggests reviewing pipeline health and opportunity stages for deals over $50K.",
  },
  {
    title: "Pipeline Quality Index",
    value: "86",
    change: "+5 pts",
    changeType: "positive",
    subtitle: "AI-detected risks",
    trend: {
      description:
        "Strong improvement in pipeline quality with reduced risk factors identified across all stages.",
    },
    aiInsights:
      "Pipeline quality has improved significantly. AI analysis shows better data hygiene, more complete opportunity fields, and increased engagement rates with prospects in the discovery phase.",
  },
  {
    title: "Revenue at Risk",
    value: "£247K",
    change: "+£12K",
    changeType: "negative",
    subtitle: "next 30 days",
    trend: {
      description:
        "Increasing revenue at risk with several large deals showing warning signs of potential churn.",
    },
    aiInsights:
      "Revenue at risk has increased by £12K. AI has identified 3 key accounts showing reduced engagement patterns. Immediate action recommended for accounts: Acme Corp, GlobalTech, and Enterprise Solutions Ltd.",
  },
];

export function KPISection() {
  const [selectedKPI, setSelectedKPI] = useState<KPIData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleKPIClick = (kpi: KPIData) => {
    setSelectedKPI(kpi);
    setDrawerOpen(true);
  };

  return (
    <>
      <section className="mb-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <CustomCard
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => handleKPIClick(kpiData[0]!)}
          >
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Discovery → SQL Conversion
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">73%</span>
              <div className="flex items-center text-sm font-semibold text-green-600">
                <RiArrowUpLine className="mr-1 h-3 w-3" />
                <span>2.1%</span>
              </div>
            </div>
            <div className="text-xs text-gray-400">vs last 30 days</div>
          </CustomCard>

          <CustomCard
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => handleKPIClick(kpiData[1]!)}
          >
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Forecast Confidence Score
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">78%</span>
              <div className="flex items-center text-sm font-semibold text-red-600">
                <RiArrowDownLine className="mr-1 h-3 w-3" />
                <span>1.5%</span>
              </div>
            </div>
            <div className="text-xs text-gray-400">vs manager commit</div>
          </CustomCard>

          <CustomCard
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => handleKPIClick(kpiData[2]!)}
          >
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Pipeline Quality Index
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">86</span>
              <div className="flex items-center text-sm font-semibold text-green-600">
                <RiArrowUpLine className="mr-1 h-3 w-3" />
                <span>5 pts</span>
              </div>
            </div>
            <div className="text-xs text-gray-400">AI-detected risks</div>
          </CustomCard>

          <CustomCard
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => handleKPIClick(kpiData[3]!)}
          >
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Revenue at Risk
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">£247K</span>
              <div className="flex items-center text-sm font-semibold text-red-600">
                <RiArrowUpLine className="mr-1 h-3 w-3" />
                <span>£12K</span>
              </div>
            </div>
            <div className="text-xs text-gray-400">next 30 days</div>
          </CustomCard>
        </div>
      </section>

      <KPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI}
      />
    </>
  );
}

