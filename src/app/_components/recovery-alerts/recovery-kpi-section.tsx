"use client";

import { useState } from "react";
import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { RecoveryKPIDrawer } from "./recovery-kpi-drawer";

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
}

interface RecoveryKPICardProps {
  title: string;
  value: string;
  change: string;
  changeValue: number;
  onClick: () => void;
}

function RecoveryKPICard({
  title,
  value,
  change,
  changeValue,
  onClick,
}: RecoveryKPICardProps) {
  const changeColor = changeValue > 0 ? "text-red-600" : "text-green-600";
  const ArrowIcon = changeValue > 0 ? RiArrowUpLine : RiArrowDownLine;

  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onClick}
    >
      <h3 className="mb-2 text-sm font-medium text-gray-500">{title}</h3>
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
