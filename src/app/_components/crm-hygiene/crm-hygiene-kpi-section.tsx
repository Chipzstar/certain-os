"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { CRMHygieneKPIDrawer } from "./crm-hygiene-kpi-drawer";

interface KPIData {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
}

const kpiData: KPIData[] = [
  {
    title: "Overall Hygiene Score",
    value: "73%",
    change: "+5%",
    changeType: "positive",
  },
  {
    title: "Missing Fields",
    value: "147",
    change: "-12",
    changeType: "negative",
  },
  {
    title: "Duplicates",
    value: "23",
    change: "-4",
    changeType: "negative",
  },
  {
    title: "Revenue at Risk",
    value: "£250k",
    change: "+£15k",
    changeType: "positive",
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

      <CRMHygieneKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI !== null ? getDrawerData(selectedKPI) : null}
      />
    </>
  );
}

