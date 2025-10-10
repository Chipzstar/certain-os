"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { ForecastKPIDrawer } from "./forecast-kpi-drawer";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

interface ForecastKPI {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
  drawerData: {
    title: string;
    value: string;
    badgeText?: string;
    badgeVariant?: "success" | "warning" | "error";
    aiInsight: string;
    breakdownByStage: Array<{
      label: string;
      value: string;
      change: number;
    }>;
  };
}

const forecastKPIs: ForecastKPI[] = [
  {
    title: "Forecast Accuracy Score",
    value: "78%",
    change: "+5.2%",
    changeType: "positive",
    calculation: {
      definition: "AI-powered score that predicts the accuracy of your current forecast based on historical win rates, deal progression patterns, and pipeline health signals.",
      formula: "Weighted average of: Historical win rate accuracy (40%) + Deal health signals (30%) + Pipeline velocity (20%) + Data completeness (10%)",
      whyItMatters: "This score helps you understand how reliable your forecast is and identify potential risks before they impact quarter-end. Use it to make better decisions about pipeline coverage and resource allocation.",
    },
    drawerData: {
      title: "Forecast Accuracy Score",
      value: "78%",
      badgeText: "High Confidence",
      badgeVariant: "success",
      aiInsight:
        "Accuracy improved 5.2% this quarter due to better discovery qualification. Enterprise deals show 22% higher predictability.",
      breakdownByStage: [
        { label: "Discovery → SQL", value: "15%", change: 15 },
        { label: "Proposal → Close", value: "8%", change: -8 },
        { label: "Enterprise Deals", value: "22%", change: 22 },
      ],
    },
  },
  {
    title: "Revenue at Risk",
    value: "£247k",
    change: "-1.8%",
    changeType: "positive",
    calculation: {
      definition: "Total forecasted revenue from deals showing warning signals of potential loss, slippage, or stagnation.",
      formula: "Sum of deal values where AI detects: No activity >14 days + Low engagement scores + Competitive threats + Missed milestones",
      whyItMatters: "Early identification allows proactive intervention to save at-risk deals. Reducing this metric by even 10% can significantly impact quarterly attainment and team performance.",
    },
    drawerData: {
      title: "Revenue at Risk",
      value: "£247k",
      badgeText: "High Risk",
      badgeVariant: "error",
      aiInsight:
        "Revenue at risk decreased 1.8% this quarter. 3 deals (£180k) show ghosting behavior with 14+ days of no contact. 2 deals (£67k) have overdue follow-ups past expected close dates.",
      breakdownByStage: [
        { label: "Ghosting Behaviour", value: "£180k", change: -5 },
        { label: "Overdue Follow-ups", value: "£67k", change: -12 },
        { label: "Low Engagement Scores", value: "£0k", change: 0 },
      ],
    },
  },
  {
    title: "Committed Revenue",
    value: "£1.2M",
    change: "+12%",
    changeType: "positive",
    calculation: {
      definition: "Revenue from deals with 90%+ probability of closing in the current forecast period, including closed-won deals.",
      formula: "Sum of: Closed Won Revenue + (High-probability deals at 90%+ stage × confidence factor)",
      whyItMatters: "This is your most reliable forecast category and forms the foundation of quarterly commits. Tracking this helps ensure you meet minimum targets and manage stakeholder expectations accurately.",
    },
    drawerData: {
      title: "Committed Revenue",
      value: "£1.2M",
      badgeText: "On Track",
      badgeVariant: "success",
      aiInsight:
        "Committed revenue increased 12% this quarter, representing 85% of target achievement. £850k closed won with £350k in high-probability deals at 90%+ stage. Strong momentum in enterprise segment.",
      breakdownByStage: [
        { label: "Closed Won", value: "£850k", change: 15 },
        { label: "Closing (90%+)", value: "£350k", change: 8 },
        { label: "Contract Review", value: "£0k", change: 0 },
      ],
    },
  },
  {
    title: "Upside Opportunities",
    value: "£420k",
    change: "+8%",
    changeType: "positive",
    calculation: {
      definition: "Potential revenue from deals showing stronger-than-expected engagement patterns and progression velocity that could close earlier or at higher values.",
      formula: "Sum of deals with: Above-average engagement (>75th percentile) + Faster stage progression + Multiple stakeholder involvement + Strong buying signals",
      whyItMatters: "These opportunities represent potential to exceed your forecast. Focusing sales efforts here can accelerate deals and drive over-achievement of quarterly targets.",
    },
    drawerData: {
      title: "Upside Opportunities",
      value: "£420k",
      badgeText: "High Potential",
      badgeVariant: "success",
      aiInsight:
        "Upside opportunities increased 8% this quarter. Strong engagement patterns detected in late-stage deals with 4 deals showing 80%+ engagement (£280k). Expansion potential identified in existing customers worth £140k.",
      breakdownByStage: [
        { label: "High Response Deals", value: "£280k", change: 12 },
        { label: "Expansion Potential", value: "£140k", change: 5 },
        { label: "Accelerated Pipeline", value: "£0k", change: 0 },
      ],
    },
  },
];

export function ForecastKPISection() {
  const [selectedKPI, setSelectedKPI] = useState<ForecastKPI["drawerData"] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleKPIClick = (kpi: ForecastKPI) => {
    setSelectedKPI(kpi.drawerData);
    setDrawerOpen(true);
  };
  return (
    <>
      <section className="mb-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {forecastKPIs.map((kpi, index) => {
            const isNegative = kpi.title === "Revenue at Risk";
            const ArrowIcon = isNegative ? RiArrowDownLine : RiArrowUpLine;
            const changeColorClass = isNegative
              ? "text-green-600"
              : kpi.change.startsWith("+")
                ? "text-green-600"
                : "text-red-600";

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
                    <ArrowIcon className="mr-1 h-3 w-3" />
                    <span>{kpi.change.replace(/^[+-]/, "")}</span>
                  </div>
                </div>
              </CustomCard>
            );
          })}
        </div>
      </section>

      <ForecastKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI}
      />
    </>
  );
}

