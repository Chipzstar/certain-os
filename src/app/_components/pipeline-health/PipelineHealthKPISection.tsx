"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { PipelineHealthKPIDrawer } from "./PipelineHealthKPIDrawer";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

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
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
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
    calculation: {
      definition: "Composite score (0-10) that evaluates the overall quality, velocity, and predictability of your sales pipeline.",
      formula: "Weighted score of: Deal progression velocity (30%) + Activity levels (25%) + Data completeness (20%) + Stage distribution (15%) + Win rate trends (10%)",
      whyItMatters: "A healthy pipeline is predictable and converts consistently. This score helps identify systemic issues early and maintain the right balance of opportunities across stages for sustainable revenue growth.",
    },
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
    calculation: {
      definition: "Deals in your pipeline with no logged activity (calls, emails, meetings, or updates) for 30 or more days.",
      formula: "Count of opportunities where: Days since last activity ≥ 30 + Stage ≠ Closed Lost + Expected close date not passed",
      whyItMatters: "Ghost deals inflate your pipeline and create false confidence in your forecast. Identifying and addressing these deals helps maintain an accurate pipeline and allows you to either revive opportunities or close them out.",
    },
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
    calculation: {
      definition: "Opportunities that have remained in the same stage for longer than the average deal cycle time for that stage.",
      formula: "Count where: Time in current stage > (Average stage duration × 1.5) + Active deal (not ghost) + Late-stage (Proposal, Negotiation, or similar)",
      whyItMatters: "Stalled deals indicate friction in the buying process or lack of urgency. Early identification allows you to diagnose issues, add resources, or adjust strategy before deals are lost to inaction.",
    },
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
    calculation: {
      definition: "Total count of data quality problems across your pipeline that could impact forecast accuracy or deal execution.",
      formula: "Sum of: Missing critical fields + Duplicate records + Outdated contact information + Invalid email/phone + Incomplete qualification data",
      whyItMatters: "Poor data quality cascades into poor forecasting, wasted effort, and lost deals. This metric helps you prioritize cleanup efforts and maintain the data standards needed for AI-powered insights to be accurate.",
    },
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
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-500">
                    {kpi.title}
                  </h3>
                  <HoverCard openDelay={200} closeDelay={100}>
                    <HoverCardTrigger asChild>
                      <button 
                        className="rounded-full p-1 hover:bg-gray-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <RiInformationLine className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                      </button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-80" align="end">
                      <div className="space-y-3">
                        <div>
                          <h4 className="mb-1 text-sm font-semibold text-gray-900">Definition</h4>
                          <p className="text-xs text-gray-600">{kpi.calculation.definition}</p>
                        </div>
                        <div>
                          <h4 className="mb-1 text-sm font-semibold text-gray-900">How It&apos;s Calculated</h4>
                          <p className="text-xs font-mono text-gray-600">{kpi.calculation.formula}</p>
                        </div>
                        <div>
                          <h4 className="mb-1 text-sm font-semibold text-gray-900">Why It Matters</h4>
                          <p className="text-xs text-gray-600">{kpi.calculation.whyItMatters}</p>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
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

