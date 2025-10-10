"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { RecoveryKPIDrawer } from "./recovery-kpi-drawer";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

interface RecoveryKPIData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeValue: number;
  breakdownItems: {
    name: string;
    amount: string;
    reason: string;
  }[];
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
}

interface RecoveryKPICardProps {
  title: string;
  value: string;
  change: string;
  changeValue: number;
  onClick: () => void;
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
}

function RecoveryKPICard({
  title,
  value,
  change,
  changeValue,
  onClick,
  calculation,
}: RecoveryKPICardProps) {
  const changeColor = changeValue > 0 ? "text-red-600" : "text-green-600";
  const ArrowIcon = changeValue > 0 ? RiArrowUpLine : RiArrowDownLine;

  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onClick}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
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
                <p className="text-xs text-gray-600">{calculation.definition}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">How It&apos;s Calculated</h4>
                <p className="text-xs font-mono text-gray-600">{calculation.formula}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">Why It Matters</h4>
                <p className="text-xs text-gray-600">{calculation.whyItMatters}</p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
      <div className="mb-1 flex items-end justify-between">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        <div className={`flex items-center text-sm font-semibold ${changeColor}`}>
          <ArrowIcon className="mr-1 h-3 w-3" />
          <span>{change}</span>
        </div>
      </div>
    </CustomCard>
  );
}

const kpiData: RecoveryKPIData[] = [
  {
    id: "revenue-at-risk",
    title: "Revenue at Risk",
    value: "£347k",
    change: "12%",
    changeValue: 12,
    breakdownItems: [
      {
        name: "Acme Corp",
        amount: "£42k",
        reason: "14 days inactive",
      },
      {
        name: "TechFlow",
        amount: "£28k",
        reason: "No follow-up",
      },
      {
        name: "DataCorp",
        amount: "£35k",
        reason: "Proposal overdue",
      },
    ],
    calculation: {
      definition: "Total value of opportunities flagged by AI as requiring immediate intervention to prevent loss or slippage.",
      formula: "Sum of deal values with: Inactivity >14 days + Missed follow-ups + Overdue proposals + Declining engagement scores + Competitive threats detected",
      whyItMatters: "These are deals that need urgent attention now. AI has identified specific warning signals that historically correlate with deal loss. Immediate action on these opportunities can save significant revenue and prevent forecast gaps.",
    },
  },
  {
    id: "meetings-at-risk",
    title: "Meetings at Risk",
    value: "18",
    change: "3",
    changeValue: -3,
    breakdownItems: [
      {
        name: "TechFlow",
        amount: "Tomorrow",
        reason: "No confirmation",
      },
      {
        name: "InnovateCo",
        amount: "Next Week",
        reason: "Missing agenda",
      },
      {
        name: "GlobalTech",
        amount: "Today",
        reason: "No prep notes",
      },
    ],
    calculation: {
      definition: "Upcoming meetings that may fail or be unproductive due to missing confirmations, agendas, or preparation.",
      formula: "Count of scheduled meetings where: No attendee confirmation + Missing agenda + No prep notes logged + <24 hours until meeting",
      whyItMatters: "Poorly prepared or unconfirmed meetings waste time, create bad impressions, and can stall deals. Addressing these issues proactively ensures every customer interaction is valuable and moves deals forward.",
    },
  },
  {
    id: "pipeline-leakage",
    title: "Pipeline Leakage",
    value: "23",
    change: "5%",
    changeValue: 5,
    breakdownItems: [
      {
        name: "InnovateCorp",
        amount: "£32k",
        reason: "21 days no progress",
      },
      {
        name: "CloudSys",
        amount: "£18k",
        reason: "No decision maker",
      },
      {
        name: "SmartData",
        amount: "£25k",
        reason: "Stalled in discovery",
      },
    ],
    calculation: {
      definition: "Deals showing signs of stagnation or slow death that will likely be removed from pipeline if not addressed quickly.",
      formula: "Count of opportunities with: No stage progression >21 days + Missing key contacts/decision makers + Extended time in early stages + No next steps defined",
      whyItMatters: "Pipeline leakage quietly erodes your forecast accuracy and wastes sales capacity. Identifying these deals early allows you to either revive them with focused effort or remove them to maintain an accurate pipeline.",
    },
  },
  {
    id: "critical-followups",
    title: "Critical Follow-ups",
    value: "31",
    change: "8%",
    changeValue: 8,
    breakdownItems: [
      {
        name: "DataCorp",
        amount: "5 days",
        reason: "Proposal follow-up overdue",
      },
      {
        name: "TechCore",
        amount: "3 days",
        reason: "Demo follow-up missed",
      },
      {
        name: "GlobalTech",
        amount: "7 days",
        reason: "Contract review overdue",
      },
    ],
    calculation: {
      definition: "High-priority follow-up actions that are overdue and could jeopardize deal momentum or customer relationships.",
      formula: "Count of overdue tasks where: Follow-up date passed + High-value deal (>£25k) + Critical stage (Proposal, Negotiation, Contract) + Deal owner notified",
      whyItMatters: "Timely follow-ups demonstrate professionalism and keep deals moving. Overdue follow-ups signal poor execution to prospects and can stall or kill deals. This metric helps prioritize what needs immediate attention.",
    },
  },
];

export function RecoveryKPISection() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedKPI, setSelectedKPI] = useState<RecoveryKPIData | null>(null);

  function handleKPIClick(kpi: RecoveryKPIData) {
    setSelectedKPI(kpi);
    setDrawerOpen(true);
  }

  return (
    <>
      <section className="mb-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {kpiData.map((kpi) => (
            <RecoveryKPICard
              key={kpi.id}
              title={kpi.title}
              value={kpi.value}
              change={kpi.change}
              changeValue={kpi.changeValue}
              onClick={() => handleKPIClick(kpi)}
              calculation={kpi.calculation}
            />
          ))}
        </div>
      </section>

      <RecoveryKPIDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        data={selectedKPI}
      />
    </>
  );
}
