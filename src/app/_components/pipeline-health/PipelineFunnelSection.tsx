"use client";

import { useState } from "react";
import { RiFullscreenLine, RiMore2Fill } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";

const funnelData = [
  { stage: "Discovery", count: 156, value: "£2.1M", color: "bg-indigo-200" },
  { stage: "Proposal", count: 102, value: "£1.8M", color: "bg-indigo-300" },
  { stage: "Negotiation", count: 84, value: "£1.5M", color: "bg-indigo-400" },
  { stage: "Commit", count: 61, value: "£1.2M", color: "bg-indigo-500" },
  { stage: "Closed Won", count: 45, value: "£980K", color: "bg-indigo-600" },
];

export function PipelineFunnelSection() {
  const [activeView, setActiveView] = useState<"rep" | "team" | "region">("rep");

  return (
    <CustomCard className="p-0">
      <div className="flex items-center justify-between border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Pipeline Funnel
        </h2>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-0 rounded-md bg-gray-100 p-0.5">
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 rounded-sm px-2 text-xs ${activeView === "team" ? "" : "text-gray-600"} ${activeView === "team" ? "bg-white shadow-sm text-gray-900" : ""}`}
              onClick={() => setActiveView("team")}
            >
              By Team
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 rounded-sm px-2 text-xs ${activeView === "rep" ? "" : "text-gray-600"} ${activeView === "rep" ? "bg-white shadow-sm text-indigo-600" : ""}`}
              onClick={() => setActiveView("rep")}
            >
              By Rep
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 rounded-sm px-2 text-xs ${activeView === "region" ? "" : "text-gray-600"} ${activeView === "region" ? "bg-white shadow-sm text-gray-900" : ""}`}
              onClick={() => setActiveView("region")}
            >
              By Region
            </Button>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="border-gray-200 hover:bg-gray-50"
          >
            <RiFullscreenLine className="h-4 w-4 text-gray-500" />
          </Button>
        </div>
      </div>
      <div className="p-6">
        <div className="relative flex items-center justify-between">
          {/* Funnel visualization */}
          <div className="flex flex-1 flex-col items-start justify-center space-y-1 py-4">
            {funnelData.map((item, index) => {
              const width = 85 - index * 12;
              return (
                <div
                  key={item.stage}
                  className="relative"
                  style={{ width: `${width}%` }}
                >
                  <div
                    className={`cursor-pointer rounded-sm ${item.color} transition-all hover:opacity-90`}
                    style={{ height: "52px" }}
                  />
                </div>
              );
            })}
          </div>

          {/* Labels on the right */}
          <div className="ml-4 flex flex-col justify-center space-y-1">
            {funnelData.map((item) => (
              <div key={item.stage} className="flex h-[52px] items-center">
                <div className="flex items-center space-x-2">
                  <div className="h-px w-8 border-t border-gray-300" />
                  <RiMore2Fill className="h-4 w-4 text-gray-400" />
                  <span className="whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.stage} ({item.count})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CustomCard>
  );
}

