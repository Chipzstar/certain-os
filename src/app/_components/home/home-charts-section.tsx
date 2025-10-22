"use client";

import { useState } from "react";
import {
  RiSparklingLine,
  RiCloseLine,
  RiFullscreenLine,
  RiDownloadLine,
} from "@remixicon/react";
import { LineChart } from "~/components/LineChart";
import { BarChart } from "~/components/BarChart";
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
import type { AvailableChartColorsKeys } from "~/lib/chartUtils";
import { pipelineData, forecastData, formatCurrency } from "../../../lib/constants";

export function ChartsSection() {
  const [pipelinePeriod, setPipelinePeriod] = useState("30");
  const [forecastQuarter, setForecastQuarter] = useState("q4-2024");
  const [simulateMeetings, setSimulateMeetings] = useState(false);
  const [showAnalysis2, setShowAnalysis2] = useState(true);
  const [isPipelineFullscreen, setIsPipelineFullscreen] = useState(false);
  const [isForecastFullscreen, setIsForecastFullscreen] = useState(false);

  // Generate simulated data with 10% increase
  const simulatedData = pipelineData.map((item) => ({
    ...item,
    "Simulated +10%":
      typeof item["Pipeline Value"] === "number"
        ? Math.round(item["Pipeline Value"] * 1.1)
        : null,
  }));

  const chartData = simulateMeetings ? simulatedData : pipelineData;
  const chartCategories = simulateMeetings
    ? ["Pipeline Value", "Forecast", "Simulated +10%"]
    : ["Pipeline Value", "Forecast"];
  const chartColors: AvailableChartColorsKeys[] = simulateMeetings
    ? ["blue", "gray", "emerald"]
    : ["blue", "gray"];

  return (
    <div className="mb-8 grid grid-cols-2 gap-8">
      <section id="pipeline-activity">
        <CustomCard className="p-0">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 text-nowrap">
              Pipeline Activity
            </h2>
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 shrink">
                <input
                  type="checkbox"
                  checked={simulateMeetings}
                  onChange={(e) => setSimulateMeetings(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                />
                <span className="truncate text-wrap shrink">
                  Simulate +10% meetings
                </span>
              </label>
              <Select value={pipelinePeriod} onValueChange={setPipelinePeriod}>
                <SelectTrigger className="max-w-[180px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="180">Last 6 months</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                className="border-gray-200 hover:bg-gray-50 p-2.5"
                onClick={() => setIsPipelineFullscreen(true)}
              >
                <RiFullscreenLine className="h-4 w-4 text-gray-500" />
              </Button>
            </div>
          </div>
          <div className="min-h-[400px] space-y-4 p-6">
            {showAnalysis2 && (
              <div className="relative rounded-lg bg-indigo-50/50 p-4">
                <div className="flex items-start gap-3">
                  <RiSparklingLine className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                  <p className="flex-1 text-sm leading-relaxed text-gray-700">
                    <span className="font-semibold text-gray-900">
                      Analysis:
                    </span>{" "}
                    Pipeline activity up 18% vs last month. 3 deals flagged as
                    at risk due to extended cycles.
                  </p>
                  <Button
                    onClick={() => setShowAnalysis2(false)}
                    variant="ghost"
                    size="icon"
                    className="h-auto w-auto shrink-0 p-1 text-gray-400 hover:bg-indigo-100 hover:text-gray-600"
                  >
                    <RiCloseLine className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            <div className="text-center">
              <p className="mb-4 text-sm font-medium text-gray-600">
                Week W6: Discovery→Proposal: 76%
              </p>
            </div>
            <LineChart
              data={chartData}
              index="week"
              categories={chartCategories}
              colors={chartColors}
              valueFormatter={formatCurrency}
              showLegend={simulateMeetings}
              connectNulls={false}
            />
          </div>
        </CustomCard>
      </section>

      <section id="forecast-timeline">
        <CustomCard className="p-0">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Forecast Timeline
            </h2>
            <div className="flex items-center gap-3">
              <Select
                value={forecastQuarter}
                onValueChange={setForecastQuarter}
              >
                <SelectTrigger className="w-[180px]" color="white">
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
                onClick={() => setIsForecastFullscreen(true)}
              >
                <RiFullscreenLine className="h-4 w-4 text-gray-500" />
              </Button>
            </div>
          </div>
          <div className="min-h-[400px] space-y-4 p-6">
            {showAnalysis2 && (
              <div className="relative rounded-lg bg-indigo-50/50 p-4">
                <div className="flex items-start gap-3">
                  <RiSparklingLine className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                  <p className="flex-1 text-sm leading-relaxed text-gray-700">
                    <span className="font-semibold text-gray-900">
                      Analysis:
                    </span>{" "}
                    Forecast up 12% vs last quarter. £180k at risk in late-stage
                    deals. AI confidence: Medium (78%)
                  </p>
                  <Button
                    onClick={() => setShowAnalysis2(false)}
                    variant="ghost"
                    size="icon"
                    className="h-auto w-auto shrink-0 p-1 text-gray-400 hover:bg-indigo-100 hover:text-gray-600"
                  >
                    <RiCloseLine className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            <BarChart
              data={forecastData}
              index="week"
              categories={["Forecast", "Actual"]}
              colors={["gray", "blue"]}
              valueFormatter={formatCurrency}
              showLegend={false}
              barCategoryGap="20%"
              showBarLabels={true}
              barLabelKey="confidence"
              barLabelFormatter={(value) =>
                typeof value === "number" ? `${value}%` : String(value)
              }
            />
          </div>
        </CustomCard>
      </section>

      {/* Pipeline Activity Fullscreen Dialog */}
      <Dialog
        open={isPipelineFullscreen}
        onOpenChange={setIsPipelineFullscreen}
      >
        <DialogContent className="max-w-[85vw] p-0" showCloseButton={false}>
          <DialogHeader className="border-b border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-xl font-semibold text-gray-900 grow">
                  Pipeline Activity - Detailed View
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
                  onClick={() => setIsPipelineFullscreen(false)}
                  className="ml-2"
                >
                  <RiCloseLine className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="h-full p-8">
            <div className="h-[calc(85vh-180px)] min-h-[600px]">
              <LineChart
                data={chartData}
                index="week"
                categories={chartCategories}
                colors={chartColors}
                valueFormatter={formatCurrency}
                showLegend={simulateMeetings}
                connectNulls={false}
                autoMinValue={true}
                yAxisWidth={80}
                className="h-full w-full"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Forecast Timeline Fullscreen Dialog */}
      <Dialog
        open={isForecastFullscreen}
        onOpenChange={setIsForecastFullscreen}
      >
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
                  onClick={() => setIsForecastFullscreen(false)}
                  className="ml-2"
                >
                  <RiCloseLine className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="h-full p-8">
            <div className="h-[calc(85vh-180px)] min-h-[600px]">
              <BarChart
                data={forecastData}
                index="week"
                categories={["Forecast", "Actual"]}
                colors={["gray", "blue"]}
                valueFormatter={formatCurrency}
                showLegend={false}
                barCategoryGap="20%"
                showBarLabels={true}
                barLabelKey="confidence"
                barLabelFormatter={(value) =>
                  typeof value === "number" ? `${value}%` : String(value)
                }
                autoMinValue={true}
                yAxisWidth={80}
                className="h-full w-full"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
