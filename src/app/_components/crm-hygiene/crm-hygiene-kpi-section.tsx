"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { CRMHygieneKPIDrawer } from "./crm-hygiene-kpi-drawer";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

interface KPIData {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
}

const kpiData: KPIData[] = [
  {
    title: "Overall Hygiene Score",
    value: "73%",
    change: "+5%",
    changeType: "positive",
    calculation: {
      definition: "Composite score measuring the overall health and completeness of your CRM data across all critical fields and records.",
      formula: "Weighted score of: Complete records (30%) + Data accuracy (25%) + Recent activity (20%) + No duplicates (15%) + Valid contact info (10%)",
      whyItMatters: "Poor CRM hygiene leads to inaccurate forecasts, missed opportunities, and wasted sales effort. A score above 80% typically correlates with 25% higher forecast accuracy and better team productivity.",
    },
  },
  {
    title: "Missing Fields",
    value: "147",
    change: "-12",
    changeType: "negative",
    calculation: {
      definition: "Count of critical fields that are empty or incomplete across active opportunities and contacts in your pipeline.",
      formula: "Total count of: Missing next steps + Empty close dates + Undefined decision makers + Incomplete contact info + Missing deal stage reasons",
      whyItMatters: "Missing data makes it impossible to accurately forecast, prioritize deals, or understand pipeline health. Each missing field reduces your ability to make data-driven decisions and can result in lost deals.",
    },
  },
  {
    title: "Duplicates",
    value: "23",
    change: "-4",
    changeType: "negative",
    calculation: {
      definition: "Number of duplicate records detected across contacts, companies, and opportunities based on matching identifiers.",
      formula: "Count of records with: Matching email addresses + Similar company names (>90% match) + Identical phone numbers + Multiple records for same individual",
      whyItMatters: "Duplicates fragment customer history, confuse team members, and lead to embarrassing double-outreach. Cleaning duplicates improves data accuracy and creates a single source of truth for each customer.",
    },
  },
  {
    title: "Revenue at Risk",
    value: "£250k",
    change: "+£15k",
    changeType: "positive",
    calculation: {
      definition: "Total pipeline value associated with records that have critical data hygiene issues that could impact deal progression or close probability.",
      formula: "Sum of opportunity values with: Missing critical fields + Ghost deals (no activity >30 days) + Incomplete qualification data + Invalid contact information",
      whyItMatters: "Data quality issues directly impact your ability to close deals. This metric highlights how much revenue is at risk due to poor CRM hygiene, helping you prioritize cleanup efforts on high-value opportunities.",
    },
  },
];

// Drawer data for each KPI
const getDrawerData = (index: number) => {
  switch (index) {
    case 0: // Overall Hygiene Score
      return {
        title: "Overall Hygiene Score",
        value: "73%",
        scoreBreakdown: [
          { label: "Missing Fields", percentage: "15%" },
          { label: "Duplicates", percentage: "8%" },
          { label: "Ghost Deals", percentage: "4%" },
        ],
        actionButtons: {
          primary: "Export Report",
          secondary: "Assign Tasks",
        },
      };
    case 1: // Missing Fields
      return {
        title: "Missing Fields",
        value: "147",
        issues: [
          {
            title: "Acme Corp Opportunity",
            badge: "Missing Next Step",
            badgeType: "warning" as const,
            aiSuggestion: "Schedule follow-up call",
            confidence: "95%",
            buttons: {
              primary: "Approve",
              secondary: "Reject",
            },
          },
        ],
        actionButtons: {
          primary: "Bulk Approve All",
          secondary: "Export Records",
        },
      };
    case 2: // Duplicates
      return {
        title: "Duplicates",
        value: "23",
        issues: [
          {
            title: "Acme Corp Contact",
            badge: "Duplicate Entry",
            badgeType: "info" as const,
            aiSuggestion: "Merge with existing contact",
            confidence: "88%",
            buttons: {
              primary: "Merge",
              secondary: "Review",
            },
          },
        ],
        actionButtons: {
          primary: "Merge All",
          secondary: "Review Duplicates",
        },
      };
    case 3: // Revenue at Risk
      return {
        title: "Revenue at Risk",
        value: "£250k",
        highRiskOpportunities: [
          { label: "Acme Corp", value: "£45,000" },
          { label: "Tech Solutions", value: "£32,000" },
        ],
        actionButtons: {
          primary: "Close Ghost Deals",
          secondary: "Review All Risks",
        },
      };
    default:
      return null;
  }
};

export function CRMHygieneKPISection() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedKPI, setSelectedKPI] = useState<number | null>(null);

  const handleKPIClick = (index: number) => {
    setSelectedKPI(index);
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
                onClick={() => handleKPIClick(index)}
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

      <CRMHygieneKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI !== null ? getDrawerData(selectedKPI) : null}
      />
    </>
  );
}

