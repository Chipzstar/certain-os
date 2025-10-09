"use client";

import { useState } from "react";
import {
  RiSparklingLine,
  RiCloseLine,
  RiFullscreenLine,
  RiDownloadLine,
} from "@remixicon/react";
import { LineChart } from "~/components/LineChart";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import type { ChartDataPoint } from "~/lib/chartTypes";

// Forecast timeline data
const forecastTimelineData: ChartDataPoint[] = [
  { month: "Jan", "Committed Pipeline": 200000, "AI Predicted": 205000, "Manager Commit": 210000 },
  { month: "Feb", "Committed Pipeline": 240000, "AI Predicted": 245000, "Manager Commit": 250000 },
  { month: "Mar", "Committed Pipeline": 290000, "AI Predicted": 295000, "Manager Commit": 300000 },
  { month: "Apr", "Committed Pipeline": 340000, "AI Predicted": 345000, "Manager Commit": 350000 },
  { month: "May", "Committed Pipeline": 390000, "AI Predicted": 395000, "Manager Commit": 400000 },
  { month: "Jun", "Committed Pipeline": 420000, "AI Predicted": 425000, "Manager Commit": 430000 },
  { month: "Jul", "Committed Pipeline": 450000, "AI Predicted": 455000, "Manager Commit": 460000 },
  { month: "Aug", "Committed Pipeline": 490000, "AI Predicted": 495000, "Manager Commit": 500000 },
  { month: "Sep", "Committed Pipeline": 520000, "AI Predicted": 525000, "Manager Commit": 530000 },
  { month: "Oct", "Committed Pipeline": 550000, "AI Predicted": 555000, "Manager Commit": 560000 },
  { month: "Nov", "Committed Pipeline": 580000, "AI Predicted": 585000, "Manager Commit": 590000 },
  { month: "Dec", "Committed Pipeline": 620000, "AI Predicted": 625000, "Manager Commit": 630000 },
];

const formatCurrency = (value: number) => `£${(value / 1000).toFixed(0)}k`;

export function ForecastTimelineSection() {
  const [selectedQuarter, setSelectedQuarter] = useState("q4-2024");
  const [showAnalysis, setShowAnalysis] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
      <CustomCard className="p-0">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Forecast Timeline
          </h2>
          <div className="flex items-center gap-3">
            <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select quarter" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="q4-2024">Q4 2024</SelectItem>
                <SelectItem value="q1-2025">Q1 2025</SelectItem>
                <SelectItem value="q2-2025">Q2 2025</SelectItem>
              </SelectContent>
            </Select>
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
        <div className="space-y-4 p-6">
          {showAnalysis && (
            <div className="relative rounded-lg  bg-indigo-50/50 p-4">
              <div className="flex items-start gap-3">
                <RiSparklingLine className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                <p className="flex-1 text-sm leading-relaxed text-gray-700">
                  <span className="font-semibold text-gray-900">
                    AI Analysis:
                  </span>{" "}
                  Forecast up 12% vs last quarter. £180k at risk in late-stage
                  deals. AI confidence: Medium (78%)
                </p>
                <Button
                  onClick={() => setShowAnalysis(false)}
                  variant="ghost"
                  size="icon"
                  className="h-auto w-auto shrink-0 p-1 text-gray-400 hover:bg-indigo-100 hover:text-gray-600"
                >
                  <RiCloseLine className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          <div className="h-[400px]">
            <LineChart
              data={forecastTimelineData}
              index="month"
              categories={["Committed Pipeline", "AI Predicted", "Manager Commit"]}
              colors={["blue", "violet", "gray"]}
              valueFormatter={formatCurrency}
              showLegend={true}
              connectNulls={false}
            />
          </div>
        </div>
      </CustomCard>

      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-[85vw] p-0" showCloseButton={false}>
          <DialogHeader className="border-b border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  Forecast Timeline - Detailed View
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
            <div className="h-[calc(85vh-180px)] min-h-[600px]">
              <LineChart
                data={forecastTimelineData}
                index="month"
                categories={["Committed Pipeline", "AI Predicted", "Manager Commit"]}
                colors={["blue", "violet", "gray"]}
                valueFormatter={formatCurrency}
                showLegend={true}
                connectNulls={false}
                autoMinValue={true}
                yAxisWidth={80}
                className="h-full w-full"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

