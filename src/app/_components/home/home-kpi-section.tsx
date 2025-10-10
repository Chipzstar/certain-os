"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { KPIDrawer } from "./home-kpi-drawer";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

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
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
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
    calculation: {
      definition: "Measures the percentage of discovery calls that successfully convert to SQL (Sales Qualified Lead) stage.",
      formula: "(Number of SQLs / Number of Discovery Calls) × 100",
      whyItMatters: "This metric helps you understand how effective your discovery process is at identifying and qualifying genuine opportunities. A higher conversion rate indicates better qualification criteria and more efficient use of sales resources.",
    },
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
    calculation: {
      definition: "AI-powered score that predicts the accuracy of your current forecast based on historical patterns, deal health signals, and pipeline velocity.",
      formula: "Weighted average of: Historical accuracy (40%) + Deal health signals (30%) + Pipeline velocity (20%) + Data completeness (10%)",
      whyItMatters: "Helps you understand how reliable your current forecast is and identify potential risks before they impact your quarter. Lower scores indicate you should review your pipeline and opportunity stages more closely.",
    },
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
    calculation: {
      definition: "Composite score (0-100) that evaluates the overall health and quality of your sales pipeline based on multiple factors.",
      formula: "Weighted score of: Data completeness (25%) + Engagement levels (25%) + Stage progression velocity (20%) + Deal age appropriateness (15%) + Next step clarity (15%)",
      whyItMatters: "A high-quality pipeline is more predictable and converts better. This score helps you identify systemic issues in your sales process and maintain pipeline hygiene, leading to more accurate forecasting and higher win rates.",
    },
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
    calculation: {
      definition: "Total value of deals in your pipeline that show warning signs of potential loss or slippage in the next 30 days.",
      formula: "Sum of deal values where AI detects: Low engagement scores + Stalled progression + Missed milestones + Competitive threats",
      whyItMatters: "Early identification of at-risk revenue allows you to take proactive measures to save deals. This metric helps prioritize which accounts need immediate attention and intervention from your team.",
    },
  },
];

export function KPISection() {
  const [selectedKPI, setSelectedKPI] = useState<KPIData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleCardClick = (kpi: KPIData) => {
    setSelectedKPI(kpi);
    setDrawerOpen(true);
  };

  const renderKPICard = (kpi: KPIData, index: number) => (
    <CustomCard
      key={index}
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={() => handleCardClick(kpi)}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500">
          {index === 0 && "Discovery → Closed Conversion"}
          {index === 1 && "Forecast Accuracy Score"}
          {index === 2 && "Pipeline Health Score"}
          {index === 3 && "Revenue at Risk"}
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
        <span className="text-3xl font-bold text-gray-900">{kpi.value}</span>
        <div className={`flex items-center text-sm font-semibold ${
          kpi.changeType === "positive" ? "text-green-600" : "text-red-600"
        }`}>
          {kpi.changeType === "positive" ? (
            <RiArrowUpLine className="mr-1 h-3 w-3" />
          ) : (
            <RiArrowDownLine className="mr-1 h-3 w-3" />
          )}
          <span>{kpi.change.replace("+", "")}</span>
        </div>
      </div>
      <div className="text-xs text-gray-400">{kpi.subtitle}</div>
    </CustomCard>
  );

  return (
    <>
      <section className="mb-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {kpiData.map((kpi, index) => renderKPICard(kpi, index))}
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

