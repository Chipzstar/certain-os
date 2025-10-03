"use client";

import { CustomCard } from "~/components/CustomCard";
import { LineChart } from "~/components/LineChart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";

const chartData = [
  {
    date: "Week 1",
    Score: 69,
  },
  {
    date: "Week 2",
    Score: 71,
  },
  {
    date: "Week 3",
    Score: 73,
  },
  {
    date: "Week 4",
    Score: 73,
  },
];

export function HygieneScoreTrend() {
  return (
    <section className="mb-8">
      <CustomCard>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Hygiene Score Trend</h2>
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
        </div>

        <LineChart
          data={chartData}
          index="date"
          categories={["Score"]}
          colors={["violet"]}
          valueFormatter={(value) => `${value}%`}
          showLegend={false}
          yAxisWidth={40}
          className="h-64"
          minValue={0}
          maxValue={100}
        />
      </CustomCard>
    </section>
  );
}

