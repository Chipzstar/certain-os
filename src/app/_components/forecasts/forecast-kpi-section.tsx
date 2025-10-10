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

// Function to calculate current quarter progress
function getCurrentQuarterProgress() {
  const now = new Date();
  const currentMonth = now.getMonth(); // 0-11
  
  // Determine current quarter
  const quarter = Math.floor(currentMonth / 3) + 1;
  const quarterStartMonth = (quarter - 1) * 3;
  const quarterEndMonth = quarterStartMonth + 2;
  
  // Calculate days in quarter
  const quarterStart = new Date(now.getFullYear(), quarterStartMonth, 1);
  const quarterEnd = new Date(now.getFullYear(), quarterEndMonth + 1, 0);
  const totalDays = Math.floor((quarterEnd.getTime() - quarterStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  // Calculate days passed
  const daysPassed = Math.floor((now.getTime() - quarterStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  // Calculate percentage (round to nearest integer)
  const percentage = Math.round((daysPassed / totalDays) * 100);
  
  return {
    quarter: `Q${quarter}`,
    percentage: Math.min(percentage, 100), // Cap at 100%
  };
}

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
    aiInsight?: string;
    breakdownByStage?: Array<{
      label: string;
      value: string;
      change: number;
    }>;
    riskCategories?: Array<{
      label: string;
      subtitle: string;
      value: string;
      borderColor: string;
      textColor: string;
    }>;
    aiRecommendations?: Array<{
      text: string;
    }>;
    quarterProgress?: {
      quarter: string;
      percentage: number;
      targetText: string;
    };
    revenueByStage?: Array<{
      label: string;
      value: string;
      valueColor: string;
    }>;
    topOpportunities?: Array<{
      label: string;
      subtitle: string;
      value: string;
      borderColor: string;
      valueColor: string;
    }>;
    actionButtons?: {
      primary: string;
      secondary: string[];
    };
  };
}

// Get current quarter progress dynamically
const getQuarterProgress = () => getCurrentQuarterProgress();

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
      riskCategories: [
        {
          label: "Ghosting Behaviour",
          subtitle: "3 deals, 14+ days no contact",
          value: "£180k",
          borderColor: "border-red-500",
          textColor: "text-red-600",
        },
        {
          label: "Overdue Follow-ups",
          subtitle: "2 deals, past expected close",
          value: "£67k",
          borderColor: "border-amber-500",
          textColor: "text-amber-600",
        },
      ],
      aiRecommendations: [
        { text: "Immediate outreach to Acme Corp (£180k risk)" },
        { text: "Schedule manager review for TechFlow deal" },
        { text: "Trigger automated re-engagement sequence" },
      ],
      actionButtons: {
        primary: "Execute AI Action",
        secondary: ["Assign to Rep", "Notify Team"],
      },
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
      get quarterProgress() {
        const qp = getQuarterProgress();
        return {
          quarter: qp.quarter,
          percentage: 85, // 85% of target achieved
          targetText: "85% of target",
        };
      },
      revenueByStage: [
        { label: "Closed Won", value: "£850k", valueColor: "text-emerald-600" },
        { label: "Closing (90%+)", value: "£350k", valueColor: "text-gray-600" },
      ],
      actionButtons: {
        primary: "Execute AI Action",
        secondary: ["Export"],
      },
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
      topOpportunities: [
        {
          label: "High Response Deals",
          subtitle: "4 deals with 80%+ engagement",
          value: "£280k",
          borderColor: "border-emerald-500",
          valueColor: "text-emerald-600",
        },
        {
          label: "Expansion Potential",
          subtitle: "Existing customers, upsell ready",
          value: "£140k",
          borderColor: "border-blue-500",
          valueColor: "text-blue-600",
        },
      ],
      aiInsight:
        "Strong engagement patterns detected in late-stage deals. Consider accelerating close timelines with additional stakeholder involvement.",
      actionButtons: {
        primary: "Execute AI Action",
        secondary: ["Review Deals"],
      },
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

