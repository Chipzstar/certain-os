"use client";

import { RiInformationLine } from "@remixicon/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { CustomCard } from "~/components/CustomCard";

interface CallProficiencySectionProps {
  onChartClick?: () => void;
}

const data = [
  {
    name: "Opener",
    Team: 10,
    "Best Performer": 15,
  },
  {
    name: "Discovery",
    Team: 62,
    "Best Performer": 85,
  },
  {
    name: "Social",
    Team: 75,
    "Best Performer": 68,
  },
  {
    name: "Takeaway",
    Team: 60,
    "Best Performer": 72,
  },
];

export function CallProficiencySection({
  onChartClick,
}: CallProficiencySectionProps) {
  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onChartClick}
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Call Proficiency Breakdown
        </h3>
        <button className="text-gray-400 transition-colors hover:text-gray-600">
          <RiInformationLine className="h-5 w-5" />
        </button>
      </div>

      <div className="mb-4 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-green-500"></div>
          <span className="text-sm text-gray-600">Team</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-blue-500"></div>
          <span className="text-sm text-gray-600">Best Performer</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={false}
            domain={[0, 100]}
            ticks={[0, 20, 40, 60, 80, 100]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
          />
          <Bar dataKey="Team" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={40} />
          <Bar
            dataKey="Best Performer"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
            barSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </CustomCard>
  );
}

