"use client";

import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";

interface MeetingKPI {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
}

const kpiData: MeetingKPI[] = [
  {
    title: "Total Meetings",
    value: "47",
    change: "8.2%",
    changeType: "positive",
  },
  {
    title: "Accepted",
    value: "34",
    change: "12.1%",
    changeType: "positive",
  },
  {
    title: "Pending",
    value: "8",
    change: "3.1%",
    changeType: "negative",
  },
  {
    title: "Show Rate",
    value: "72%",
    change: "5.2%",
    changeType: "positive",
  },
];

export function MeetingsKPISection() {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi, index) => (
          <CustomCard key={index}>
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              {kpi.title}
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">
                {kpi.value}
              </span>
              <div
                className={`flex items-center text-sm font-semibold ${
                  kpi.changeType === "positive"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {kpi.changeType === "positive" ? (
                  <RiArrowUpLine className="mr-1 h-3 w-3" />
                ) : (
                  <RiArrowDownLine className="mr-1 h-3 w-3" />
                )}
                <span>{kpi.change}</span>
              </div>
            </div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

