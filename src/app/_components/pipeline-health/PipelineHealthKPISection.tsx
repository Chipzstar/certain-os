"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { PipelineHealthKPIDrawer } from "./PipelineHealthKPIDrawer";

interface KPIData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  subtitle: string;
  trend: {
    description: string;
  };
  aiInsights: string;
}

const kpiData: KPIData[] = [
  {
    id: "health-score",
    title: "Pipeline Health Score",
    value: "8.2",
    change: "+0.4",
    changeType: "positive",
    subtitle: "out of 10",
    trend: {
      description:
        "Steady upward trend over the last 30 days with notable improvement after CRM hygiene cleanup.",
    },
    aiInsights:
      "Your pipeline health has improved due to better data quality and increased activity tracking. AI detected that deals with regular touchpoints have 85% higher close rates.",
  },
  {
    id: "ghost-deals",
    title: "Ghost Deals Detected",
    value: "19",
    change: "Inactive >30d",
    changeType: "neutral",
    subtitle: "requiring attention",
    trend: {
      description:
        "Slight increase from last month, primarily in enterprise segment.",
    },
    aiInsights:
      "AI identified 19 opportunities with no activity for 30+ days. These represent £425k in potential revenue and require immediate attention.",
  },
  {
    id: "stalled-deals",
    title: "Stalled Deals",
    value: "14",
    change: "£187k",
    changeType: "neutral",
    subtitle: "in value",
    trend: {
      description:
        "Consistent with historical averages but concentrated in Q4 deals.",
    },
    aiInsights:
      "14 deals have stalled in proposal or negotiation stages. AI recommends executive-level intervention and value reinforcement.",
  },
  {
    id: "crm-hygiene",
    title: "CRM Hygiene Risks",
    value: "47",
    change: "Issues",
    changeType: "neutral",
    subtitle: "data quality issues",
    trend: {
      description: "Improving trend following automated cleanup processes.",
    },
    aiInsights:
      "47 data quality issues detected including duplicates, missing fields, and outdated contact information affecting forecast accuracy.",
  },
];

export function PipelineHealthKPISection() {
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
          {kpiData.map((kpi, index) => {
            const showArrow = kpi.changeType === "positive" || kpi.changeType === "negative";
            const ArrowIcon = kpi.changeType === "positive" ? RiArrowUpLine : RiArrowDownLine;
            const changeColorClass = 
              kpi.changeType === "positive" ? "text-green-600" : 
              kpi.changeType === "negative" ? "text-red-600" : 
              "text-gray-500";

            return (
              <CustomCard
                key={index}
                className="cursor-pointer transition-shadow hover:shadow-lg"
                onClick={() => handleKPIClick(kpi)}
              >
                <h3 className="mb-2 text-sm font-medium text-gray-500">
                  {kpi.title}
                </h3>
                <div className="mb-1 flex items-end justify-between">
                  <span className="text-3xl font-bold text-gray-900">
                    {kpi.value}
                  </span>
                  <div className={`flex items-center text-sm font-semibold ${changeColorClass}`}>
                    {showArrow && <ArrowIcon className="mr-1 h-3 w-3" />}
                    <span>{kpi.change}</span>
                  </div>
                </div>
              </CustomCard>
            );
          })}
        </div>
      </section>

      <PipelineHealthKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI}
      />
    </>
  );
}

