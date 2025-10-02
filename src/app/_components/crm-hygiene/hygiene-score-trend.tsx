"use client";

import { CustomCard } from "~/components/CustomCard";
import { LineChart } from "~/components/LineChart";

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
          <select className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
            <option>Last 30 days</option>
            <option>Last 60 days</option>
            <option>Last 90 days</option>
          </select>
        </div>

        <LineChart
          data={chartData}
          index="date"
          categories={["Score"]}
          colors={["indigo"]}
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

