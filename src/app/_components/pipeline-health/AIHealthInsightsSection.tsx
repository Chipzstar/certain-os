"use client";

import { RiArrowRightLine, RiFilterLine, RiDownloadLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

const insights = [
  {
    id: "inactive-deals",
    title: "23% of deals in Commit show no activity",
    description: "£180k at risk • High confidence",
    risk: "High Risk",
    riskColor: "bg-red-50 text-red-700 border-red-100",
    action: "Take Action",
    actionColor: "text-red-600",
  },
  {
    id: "duplicate-opps",
    title: "£92k flagged in duplicate opportunities",
    description: "Risk of double-counting • Medium confidence",
    risk: "At Risk",
    riskColor: "bg-yellow-50 text-yellow-700 border-yellow-100",
    action: "Fix Now",
    actionColor: "text-yellow-600",
  },
  {
    id: "hygiene-improvement",
    title: "Pipeline hygiene improved +12%",
    description: "vs last quarter • Trending positively",
    risk: "Low Priority",
    riskColor: "bg-green-50 text-green-700 border-green-100",
    action: "View Details",
    actionColor: "text-green-600",
  },
];

export function AIHealthInsightsSection() {
  return (
    <CustomCard className="p-0">
      <div className="flex items-center justify-between border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          AI Health Insights
        </h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            Filter
            <RiFilterLine className="ml-2 h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="sm">
            Export
            <RiDownloadLine className="ml-2 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="space-y-4 p-6">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="flex cursor-pointer items-start justify-between rounded-lg border border-gray-100 bg-white p-4 transition-colors hover:bg-gray-50"
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {insight.title}
              </p>
              <p className="mt-1 text-xs text-gray-500">{insight.description}</p>
            </div>
            <div className="ml-4 flex flex-shrink-0 items-center space-x-3">
              <Badge variant="outline" className={`${insight.riskColor} border`}>
                {insight.risk}
              </Badge>
              <button className={`flex items-center text-sm font-medium ${insight.actionColor} hover:underline`}>
                {insight.action}
                <RiArrowRightLine className="ml-1 h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </CustomCard>
  );
}

