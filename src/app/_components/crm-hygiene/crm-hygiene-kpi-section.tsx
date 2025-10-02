"use client";

import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";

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

export function CRMHygieneKPISection() {
  return (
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
            <CustomCard key={index} className="transition-shadow hover:shadow-lg">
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
  );
}

