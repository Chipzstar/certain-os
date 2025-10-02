"use client";

import { CustomCard } from "~/components/CustomCard";

interface RecoveryMetric {
  label: string;
  value: string;
  progress: number;
  color: string;
}

const recoveryMetrics: RecoveryMetric[] = [
  {
    label: "Pipeline Recovered",
    value: "+£120k",
    progress: 65,
    color: "bg-green-500",
  },
  {
    label: "Follow-ups Resolved",
    value: "+37",
    progress: 78,
    color: "bg-green-500",
  },
  {
    label: "Opps Reactivated",
    value: "+12",
    progress: 45,
    color: "bg-green-500",
  },
];

export function RecoveryImpactSection() {
  return (
    <section>
      <CustomCard>
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          Recovery Impact
        </h2>

        <div className="space-y-6">
          {recoveryMetrics.map((metric) => (
            <div key={metric.label}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">
                  {metric.label}
                </span>
                <span className="text-lg font-bold text-green-600">
                  {metric.value}
                </span>
              </div>
              <div className="relative h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full ${metric.color} transition-all duration-300`}
                  style={{ width: `${metric.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CustomCard>
    </section>
  );
}

