"use client";

import { useState } from "react";
import {
  ForecastKPISection,
  ForecastTimelineSection,
  AIForecastInsightsSection,
  ForecastBreakdownSection,
} from "../forecasts";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

// Mock data for reps - replace with actual data from your API/database
const SALES_REPS = [
  { id: "all", name: "All Reps" },
  { id: "rep1", name: "John Smith" },
  { id: "rep2", name: "Sarah Johnson" },
  { id: "rep3", name: "Michael Chen" },
  { id: "rep4", name: "Emily Rodriguez" },
  { id: "rep5", name: "David Kim" },
];

export function ForecastsDashboard() {
  const [timeRange, setTimeRange] = useState<string>("30d");
  const [selectedRep, setSelectedRep] = useState<string>("all");

  return (
    <main className="relative min-h-screen w-full p-8">
      <ForecastKPISection />
      
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Time Range Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Time Range:</span>
            <ToggleGroup
              type="single"
              value={timeRange}
              onValueChange={(value: string) => {
                if (value) setTimeRange(value);
              }}
              className="border border-gray-200 bg-white p-1"
            >
              <ToggleGroupItem value="30d" aria-label="30 days">
                30d
              </ToggleGroupItem>
              <ToggleGroupItem value="90d" aria-label="90 days">
                90d
              </ToggleGroupItem>
              <ToggleGroupItem value="ytd" aria-label="Year to date">
                YTD
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Rep Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Rep:</span>
            <Select value={selectedRep} onValueChange={setSelectedRep}>
              <SelectTrigger className="w-[200px] bg-white">
                <SelectValue placeholder="Select a rep" />
              </SelectTrigger>
              <SelectContent>
                {SALES_REPS.map((rep) => (
                  <SelectItem key={rep.id} value={rep.id}>
                    {rep.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <GenerateReportDialog context="forecasts" />
      </div>
      
      <div className="mb-8 grid grid-cols-2 gap-8">
        <section id="forecast-timeline">
          <ForecastTimelineSection />
        </section>

        <section id="ai-forecast-insights">
          <AIForecastInsightsSection />
        </section>
      </div>

      <ForecastBreakdownSection />
    </main>
  );
}

