import { LineChart } from "~/components/LineChart";
import { BarChart } from "~/components/BarChart";
import { CustomCard } from "~/components/CustomCard";
import { pipelineData, forecastData, formatCurrency } from "../constants";

export function ChartsSection() {
  return (
    <div className="mb-8 grid grid-cols-2 gap-8">
      <section>
        <CustomCard className="p-0">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Pipeline Activity
            </h2>
            <select className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20">
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>Last 6 months</option>
            </select>
          </div>
          <div className="p-6">
            <LineChart
              data={pipelineData}
              index="week"
              categories={["Pipeline Value", "Forecast"]}
              colors={["blue", "gray"]}
              valueFormatter={formatCurrency}
              showLegend={false}
            />
          </div>
        </CustomCard>
      </section>

      <section>
        <CustomCard className="p-0">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Forecast Timeline
            </h2>
            <select className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20">
              <option>Q4 2024</option>
              <option>Q1 2025</option>
              <option>Q2 2025</option>
            </select>
          </div>
          <div className="p-6">
            <BarChart
              data={forecastData}
              index="month"
              categories={["Committed", "Best Case", "Pipeline"]}
              colors={["emerald", "blue", "gray"]}
              valueFormatter={formatCurrency}
              showLegend={true}
              legendPosition="center"
            />
          </div>
        </CustomCard>
      </section>
    </div>
  );
}

