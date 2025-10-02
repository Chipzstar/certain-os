"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { CustomCard } from "~/components/CustomCard";
import { RiInformationLine } from "@remixicon/react";

interface EmailStyleRadarSectionProps {
  onChartClick?: () => void;
}

const data = [
  {
    subject: "Response Rate",
    Team: 55,
    "Best Performer": 70,
    fullMark: 100,
  },
  {
    subject: "CTA Strength",
    Team: 68,
    "Best Performer": 85,
    fullMark: 100,
  },
  {
    subject: "Subject Line",
    Team: 60,
    "Best Performer": 75,
    fullMark: 100,
  },
  {
    subject: "Personalisation",
    Team: 52,
    "Best Performer": 80,
    fullMark: 100,
  },
  {
    subject: "Length",
    Team: 72,
    "Best Performer": 78,
    fullMark: 100,
  },
  {
    subject: "Follow-up",
    Team: 58,
    "Best Performer": 82,
    fullMark: 100,
  },
];

export function EmailStyleRadarSection({
  onChartClick,
}: EmailStyleRadarSectionProps) {
  return (
    <CustomCard
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={onChartClick}
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Email Style vs Best Performer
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

