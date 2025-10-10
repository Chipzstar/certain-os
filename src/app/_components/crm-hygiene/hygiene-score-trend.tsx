"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { RiBrushLine } from "@remixicon/react";
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

const chartData = [
  {
    date: "Week 1",
    Score: 20,
    missingFields: 156,
    duplicates: 23,
    revenueAtRisk: 250,
    change: "+5%",
    changeType: "positive"
  },
  {
    date: "Week 2",
    Score: 40,
    missingFields: 147,
    duplicates: 22,
    revenueAtRisk: 230,
    change: "+3%",
    changeType: "positive"
  },
  {
    date: "Week 3",
    Score: 62,
    missingFields: 138,
    duplicates: 19,
    revenueAtRisk: 210,
    change: "+2%",
    changeType: "positive"
  },
  {
    date: "Week 4",
    Score: 72,
    missingFields: 129,
    duplicates: 17,
    revenueAtRisk: 190,
    change: "+1%",
    changeType: "positive"
  },
  {
    date: "Week 5",
    Score: 80,
    missingFields: 120,
    duplicates: 15,
    revenueAtRisk: 170,
    change: "+1%",
    changeType: "positive"
  },
];

// Helper function to format tooltip data
const formatTooltipData = (data: {
  date: string;
  Score: number;
  missingFields: number;
  duplicates: number;
  revenueAtRisk: number;
  change: string;
  changeType: string;
}) => {
  const prevWeekIndex = chartData.findIndex(item => item.date === data.date) - 1;
  const prevWeek = prevWeekIndex >= 0 ? chartData[prevWeekIndex] : null;
  
  const missingFieldsChange = prevWeek ? data.missingFields - prevWeek.missingFields : 0;
  const duplicatesChange = prevWeek ? data.duplicates - prevWeek.duplicates : 0;
  const revenueChange = prevWeek ? data.revenueAtRisk - prevWeek.revenueAtRisk : 0;
  
  return {
    hygieneScore: `${data.Score}% (${data.change})`,
    missingFields: `${data.missingFields} (${missingFieldsChange >= 0 ? '+' : ''}${missingFieldsChange})`,
    duplicates: `${data.duplicates} (${duplicatesChange >= 0 ? '+' : ''}${duplicatesChange})`,
    revenueAtRisk: `£${data.revenueAtRisk}k (${revenueChange >= 0 ? '+' : ''}£${Math.abs(revenueChange)}k)`
  };
};

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ 
    payload: {
      date: string;
      Score: number;
      missingFields: number;
      duplicates: number;
      revenueAtRisk: number;
      change: string;
      changeType: string;
    }
  }>;
  label?: string;
}) => {
  if (active && payload?.length) {
    const data = payload[0]?.payload;
    if (!data) return null;
    
    const tooltipData = formatTooltipData(data);
    
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
        <div className="mb-2 text-sm font-semibold text-gray-900">{label} Summary</div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">Hygiene Score:</span>
            <span className="font-medium text-gray-900">{tooltipData.hygieneScore}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Missing Fields:</span>
            <span className="font-medium text-green-600">{tooltipData.missingFields}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Duplicates:</span>
            <span className="font-medium text-green-600">{tooltipData.duplicates}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Revenue at Risk:</span>
            <span className="font-medium text-red-600">{tooltipData.revenueAtRisk}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function HygieneScoreTrend() {
  const [selectedMetric, setSelectedMetric] = useState("Hygiene Score");

  return (
    <section className="mb-8">
      <CustomCard>
        <header className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Hygiene Score Trend</h2>
          <div className="flex items-center space-x-3">
            <Select defaultValue="30">
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Last 30 days" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="60">Last 60 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hygiene Score">Hygiene Score</SelectItem>
                <SelectItem value="Missing Fields">Missing Fields</SelectItem>
                <SelectItem value="Duplicates">Duplicates</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <section className="relative">
          <ResponsiveContainer width="100%" height={256}>
            <RechartsLineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="Score" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2, fill: "#fff" }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
          
          {/* CRM Cleanup Annotation */}
          <div className="absolute left-[8%] top-[75%] flex items-center space-x-1 rounded-lg bg-white px-2 py-1 shadow-sm border border-gray-200">
            <RiBrushLine className="h-3 w-3 text-gray-600" />
            <span className="text-xs font-medium text-gray-700">CRM Cleanup (+5%)</span>
          </div>
        </section>
      </CustomCard>
    </section>
  );
}

