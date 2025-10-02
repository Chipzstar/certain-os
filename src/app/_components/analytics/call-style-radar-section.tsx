"use client";

import { RiInformationLine } from "@remixicon/react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer
} from "recharts";
import { CustomCard } from "~/components/CustomCard";

interface CallStyleRadarSectionProps {
  onChartClick?: () => void;
}

const data = [
  {
    subject: "Talk/Listen Ratio",
    Team: 65,
    "Best Performer": 85,
    fullMark: 100,
  },
  {
    subject: "Question Rate",
    Team: 72,
    "Best Performer": 88,
    fullMark: 100,
  },
  {
    subject: "Longest Monologue",
    Team: 78,
    "Best Performer": 82,
    fullMark: 100,
  },
  {
    subject: "Talk Speed",
    Team: 70,
    "Best Performer": 75,
    fullMark: 100,
  },
  {
    subject: "Filler Words",
    Team: 68,
    "Best Performer": 80,
    fullMark: 100,
  },
  {
    subject: "Interaction Score",
    Team: 55,
    "Best Performer": 78,
    fullMark: 100,
  },
];

export function CallStyleRadarSection({
  onChartClick,
}: CallStyleRadarSectionProps) {
  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onChartClick}
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Call Style vs Best Performer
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
        <RadarChart data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            tickLine={false}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: "#9ca3af", fontSize: 10 }}
            axisLine={false}
          />
          <Radar
            name="Team"
            dataKey="Team"
            stroke="#22c55e"
            fill="#22c55e"
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <Radar
            name="Best Performer"
            dataKey="Best Performer"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </CustomCard>
  );
}

