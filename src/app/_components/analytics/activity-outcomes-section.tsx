"use client";

import { useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CustomCard } from "~/components/CustomCard";

interface ActivityOutcomesSectionProps {
  onChartClick?: () => void;
}

const callsData = [
  { volume: 4, conversion: 3 },
  { volume: 5, conversion: 2 },
  { volume: 5, conversion: 20 },
  { volume: 6, conversion: 22 },
  { volume: 7, conversion: 5 },
  { volume: 7, conversion: 24 },
  { volume: 8, conversion: 6 },
  { volume: 8, conversion: 25 },
  { volume: 9, conversion: 7 },
  { volume: 9, conversion: 26 },
  { volume: 10, conversion: 8 },
  { volume: 11, conversion: 8 },
  { volume: 12, conversion: 7 },
  { volume: 13, conversion: 6 },
  { volume: 15, conversion: 6 },
];

const emailsData = [
  { volume: 4, conversion: 8 },
  { volume: 5, conversion: 12 },
  { volume: 6, conversion: 15 },
  { volume: 7, conversion: 18 },
  { volume: 8, conversion: 14 },
  { volume: 9, conversion: 20 },
  { volume: 10, conversion: 16 },
  { volume: 11, conversion: 22 },
  { volume: 12, conversion: 19 },
  { volume: 13, conversion: 24 },
  { volume: 14, conversion: 21 },
  { volume: 15, conversion: 25 },
];

export function ActivityOutcomesSection({
  onChartClick,
}: ActivityOutcomesSectionProps) {
  const [activeTab, setActiveTab] = useState<"calls" | "emails">("calls");

  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onChartClick}
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Activity vs Outcomes
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("calls")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "calls"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Calls
          </button>
          <button
            onClick={() => setActiveTab("emails")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "emails"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Emails
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            type="number"
            dataKey="volume"
            name="Daily Call Volume"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={false}
            domain={[0, 16]}
            ticks={[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]}
            label={{
              value: "Daily Call Volume",
              position: "bottom",
              offset: 20,
              fill: "#6b7280",
              fontSize: 12,
            }}
          />
          <YAxis
            type="number"
            dataKey="conversion"
            name="Conversion Rate"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={false}
            domain={[0, 30]}
            ticks={[0, 5, 10, 15, 20, 25, 30]}
            label={{
              value: "Conversion Rate (%)",
              angle: -90,
              position: "insideLeft",
              fill: "#6b7280",
              fontSize: 12,
            }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
            formatter={(value: number, name: string) => {
              if (name === "volume") return [value, "Daily Volume"];
              if (name === "conversion") return [`${value}%`, "Conversion Rate"];
              return [value, name];
            }}
          />
          {activeTab === "calls" ? (
            <Scatter
              name="Calls"
              data={callsData}
              fill="#22c55e"
              fillOpacity={0.6}
            />
          ) : (
            <Scatter
              name="Emails"
              data={emailsData}
              fill="#3b82f6"
              fillOpacity={0.6}
            />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </CustomCard>
  );
}

