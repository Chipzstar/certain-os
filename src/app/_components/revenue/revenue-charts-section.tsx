"use client";

import { CustomCard } from "~/components/CustomCard";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell
} from "recharts";
import { RiInformationLine } from "@remixicon/react";

const topSegmentsData = [
  { segment: 'FinTech Enterprise', revenue: 2100 },
  { segment: 'SaaS Large', revenue: 1800 },
  { segment: 'FinTech Large', revenue: 1650 },
  { segment: 'Healthcare Large', revenue: 1400 },
  { segment: 'SaaS Enterprise', revenue: 1200 },
];

const dealSizeTimeData = [
  { time: 2.1, size: 45, segment: 'FinTech' },
  { time: 3.4, size: 78, segment: 'SaaS' },
  { time: 1.8, size: 32, segment: 'Healthcare' },
  { time: 4.2, size: 156, segment: 'FinTech' },
  { time: 2.8, size: 89, segment: 'LegalTech' },
  { time: 5.1, size: 234, segment: 'FinTech' },
  { time: 3.7, size: 123, segment: 'SaaS' },
  { time: 2.5, size: 67, segment: 'Healthcare' },
  { time: 4.8, size: 198, segment: 'SaaS' },
  { time: 3.2, size: 98, segment: 'LegalTech' },
];

export function RevenueChartsSection() {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Revenue Segments */}
        <CustomCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Top Revenue Segments</h3>
            <RiInformationLine 
              className="h-4 w-4 cursor-pointer text-gray-400 hover:text-gray-600" 
              title="Segments ranked by total closed won revenue"
            />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={topSegmentsData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  type="number"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `£${value}k`}
                />
                <YAxis 
                  type="category"
                  dataKey="segment"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={120}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
                          <p className="text-sm font-semibold text-gray-900">
                            {payload[0]?.payload.segment}
                          </p>
                          <p className="text-sm text-gray-600">
                            Revenue: £{payload[0]?.value}k
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CustomCard>

        {/* Deal Size vs Time to Close */}
        <CustomCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Deal Size vs Time to Close</h3>
            <RiInformationLine 
              className="h-4 w-4 cursor-pointer text-gray-400 hover:text-gray-600"
              title="Average deal size plotted against sales cycle length"
            />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  type="number"
                  dataKey="time"
                  name="Time"
                  unit=" months"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: 'Time to Close (months)', position: 'insideBottom', offset: -5, style: { fontSize: 12, fill: '#374151' } }}
                />
                <YAxis 
                  type="number"
                  dataKey="size"
                  name="Size"
                  unit="k"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: 'Deal Size (£k)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#374151' } }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
                          <p className="text-sm font-semibold text-gray-900">
                            {payload[0]?.payload.segment}
                          </p>
                          <p className="text-sm text-gray-600">
                            Time: {payload[0]?.payload.time} months
                          </p>
                          <p className="text-sm text-gray-600">
                            Deal Size: £{payload[0]?.payload.size}k
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                  cursor={{ strokeDasharray: '3 3' }}
                />
                <Scatter 
                  name="Deals" 
                  data={dealSizeTimeData} 
                  fill="#4F46E5"
                  fillOpacity={0.7}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </CustomCard>
      </div>
    </section>
  );
}

