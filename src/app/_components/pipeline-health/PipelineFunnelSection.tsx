"use client";

import { useState } from "react";
import {
  RiFullscreenLine,
  RiMore2Fill,
  RiCloseLine,
  RiDownloadLine,
} from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

const funnelData = [
  { stage: "Discovery", count: 156, value: "£2.1M", color: "bg-indigo-200" },
  { stage: "Proposal", count: 102, value: "£1.8M", color: "bg-indigo-300" },
  { stage: "Negotiation", count: 84, value: "£1.5M", color: "bg-indigo-400" },
  { stage: "Commit", count: 61, value: "£1.2M", color: "bg-indigo-500" },
  { stage: "Closed Won", count: 45, value: "£980K", color: "bg-indigo-600" },
];

export function PipelineFunnelSection() {
  const [activeView, setActiveView] = useState<"rep" | "team" | "region">("rep");
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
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
            onClick={() => setIsFullscreen(true)}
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

    {/* Fullscreen Dialog */}
    <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
      <DialogContent className="max-w-[85vw] p-0" showCloseButton={false}>
        <DialogHeader className="border-b border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-xl font-semibold text-gray-900">
                Pipeline Funnel - Detailed View
              </DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-200 hover:bg-gray-50"
              >
                <span className="text-sm">Download PNG</span>
                <RiDownloadLine className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-200 hover:bg-gray-50"
              >
                <span className="text-sm">Export CSV</span>
                <RiDownloadLine className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(false)}
                className="ml-2"
              >
                <RiCloseLine className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </DialogHeader>
        <div className="p-8 h-full">
          <div className="h-[calc(85vh-180px)] min-h-[600px] flex items-center">
            <div className="relative flex w-full items-center justify-between">
              {/* Funnel visualization - Enlarged */}
              <div className="flex flex-1 flex-col items-start justify-center space-y-3 py-8">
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
                        style={{ height: "100px" }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Labels on the right - Enlarged */}
              <div className="ml-8 flex flex-col justify-center space-y-3">
                {funnelData.map((item) => (
                  <div key={item.stage} className="flex h-[100px] items-center">
                    <div className="flex items-center space-x-4">
                      <div className="h-px w-16 border-t-2 border-gray-300" />
                      <RiMore2Fill className="h-6 w-6 text-gray-400" />
                      <div>
                        <span className="block whitespace-nowrap text-lg font-semibold text-gray-900">
                          {item.stage}
                        </span>
                        <span className="block whitespace-nowrap text-base text-gray-600">
                          {item.count} deals • {item.value}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}

