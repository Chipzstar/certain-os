"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import {
  RiFullscreenLine,
  RiCloseLine,
  RiDownloadLine,
} from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

interface ForecastInsight {
  title: string;
  subtitle: string;
  actionLabel: string;
  borderColor: string;
  bgColor: string;
}

const insights: ForecastInsight[] = [
  {
    title: "3 deals in commit stage show ghosting behaviour",
    subtitle: "£180k at risk",
    actionLabel: "Take Action",
    borderColor: "border-amber-500",
    bgColor: "bg-amber-50/50",
  },
  {
    title: "£120k of upside flagged in late-stage deals",
    subtitle: "High response rates detected",
    actionLabel: "Review Deals",
    borderColor: "border-indigo-500",
    bgColor: "bg-indigo-50/50",
  },
  {
    title: "Forecast accuracy improved 8% vs last month",
    subtitle: "AI model confidence increasing",
    actionLabel: "View Details",
    borderColor: "border-indigo-500",
    bgColor: "bg-indigo-50/50",
  },
];

export function AIForecastInsightsSection() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
    <CustomCard className="p-0">
      <div className="flex items-center justify-between border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          AI Forecast Insights
        </h2>
        <Button
          variant="outline"
          size="icon"
          className="border-gray-200 hover:bg-gray-50"
          onClick={() => setIsFullscreen(true)}
        >
          <RiFullscreenLine className="h-4 w-4 text-gray-500" />
        </Button>
      </div>
      <div className="space-y-4 p-6">
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`rounded-lg ${insight.bgColor} p-4`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="mb-1 text-sm font-semibold text-gray-900">
                  {insight.title}
                </p>
                <p className="text-sm text-gray-600">{insight.subtitle}</p>
              </div>
              <Button
                variant="link"
                className="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                {insight.actionLabel}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </CustomCard>

    {/* Fullscreen Dialog */}
    <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
      <DialogContent className="max-w-[85vw] p-0" showCloseButton={false}>
        <DialogHeader className="border-b border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-xl font-semibold text-gray-900">
                AI Forecast Insights - Detailed View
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
          <div className="h-[calc(85vh-180px)] min-h-[600px] overflow-y-auto">
            <div className="space-y-6">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className={`rounded-lg border-l-4 ${insight.borderColor} ${insight.bgColor} p-6`}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <p className="mb-2 text-lg font-semibold text-gray-900">
                        {insight.title}
                      </p>
                      <p className="text-base text-gray-600">
                        {insight.subtitle}
                      </p>
                    </div>
                    <Button
                      variant="link"
                      className="shrink-0 text-base font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      {insight.actionLabel}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}

