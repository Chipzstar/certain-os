"use client";

import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

interface MeetingKPI {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  subtitle: string;
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
}

interface MeetingsKPISectionProps {
  meetingStats: {
    totalMeetings: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    noShows: number;
    byType: Record<string, number>;
    bySentiment: Record<string, number>;
    showRate: number;
    changes?: {
      totalMeetings: { value: number; isPositive: boolean };
      completed: { value: number; isPositive: boolean };
      scheduled: { value: number; isPositive: boolean };
      showRate: { value: number; isPositive: boolean };
    };
  };
  isLoading?: boolean;
}

export function MeetingsKPISection({ meetingStats, isLoading = false }: MeetingsKPISectionProps) {
  // Use show rate from API
  const showRate = Math.round(meetingStats.showRate);

  // Helper to format change percentage
  const formatChange = (change?: { value: number; isPositive: boolean }) => {
    if (!change) return null;
    return {
      value: `${change.value.toFixed(1)}%`,
      type: change.isPositive ? "positive" as const : "negative" as const,
    };
  };

  // Get changes from API or use defaults
  const totalMeetingsChange = formatChange(meetingStats.changes?.totalMeetings);
  const completedChange = formatChange(meetingStats.changes?.completed);
  const scheduledChange = formatChange(meetingStats.changes?.scheduled);
  const showRateChange = formatChange(meetingStats.changes?.showRate);

  const kpiData: MeetingKPI[] = [
    {
      title: "Total Meetings",
      value: meetingStats.totalMeetings.toString(),
      change: totalMeetingsChange?.value ?? "0.0%",
      changeType: totalMeetingsChange?.type ?? "positive",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Total number of meetings across all statuses (scheduled, completed, cancelled, no-shows).",
        formula: "Sum of all meetings in the selected time period",
        whyItMatters: "This is your overall meeting volume and a key indicator of pipeline activity. Tracking total meetings helps assess outreach effectiveness and workload distribution.",
      },
    },
    {
      title: "Completed",
      value: meetingStats.completed.toString(),
      change: completedChange?.value ?? "0.0%",
      changeType: completedChange?.type ?? "positive",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Number of meetings that were successfully completed with the prospect.",
        formula: "Count of meetings with status = 'completed'",
        whyItMatters: "Completed meetings represent actual conversations with prospects. This metric directly correlates with pipeline progression and opportunity creation.",
      },
    },
    {
      title: "Scheduled",
      value: meetingStats.scheduled.toString(),
      change: scheduledChange?.value ?? "0.0%",
      changeType: scheduledChange?.type ?? "positive",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Number of meetings currently scheduled for future dates.",
        formula: "Count of meetings with status = 'scheduled' and date >= today",
        whyItMatters: "This represents your forward-looking pipeline. A healthy number of scheduled meetings ensures consistent prospect engagement and predictable workflow.",
      },
    },
    {
      title: "Show Rate",
      value: `${showRate}%`,
      change: showRateChange?.value ?? "0.0%",
      changeType: showRateChange?.type ?? "positive",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Percentage of scheduled meetings where prospects actually showed up.",
        formula: "(Completed Meetings / (Completed Meetings + No-Shows)) × 100",
        whyItMatters: "High show rates indicate quality prospect engagement and effective meeting preparation. Low rates may signal poor qualification, timing issues, or lack of follow-up reminders.",
      },
    },
  ];

  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi, index) => (
          <CustomCard key={index}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">
                {kpi.title}
              </h3>
              <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <button className="rounded-full p-1 hover:bg-gray-100">
                    <RiInformationLine className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                  </button>
                </HoverCardTrigger>
                <HoverCardContent className="w-80" align="end">
                  <div className="space-y-3">
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">Definition</h4>
                      <p className="text-xs text-gray-600">{kpi.calculation.definition}</p>
                    </div>
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">How It&apos;s Calculated</h4>
                      <p className="text-xs font-mono text-gray-600">{kpi.calculation.formula}</p>
                    </div>
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">Why It Matters</h4>
                      <p className="text-xs text-gray-600">{kpi.calculation.whyItMatters}</p>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <div className="mb-1 flex items-end justify-between">
              {isLoading ? (
                <div className="h-9 w-24 animate-pulse rounded bg-gray-200" />
              ) : (
                <span className="text-3xl font-bold text-gray-900">{kpi.value}</span>
              )}
              {isLoading ? (
                <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
              ) : (
                <div className={`flex items-center text-sm font-semibold ${
                  kpi.changeType === "positive" ? "text-green-600" : "text-red-600"
                }`}>
                  {kpi.changeType === "positive" ? (
                    <RiArrowUpLine className="mr-1 h-3 w-3" />
                  ) : (
                    <RiArrowDownLine className="mr-1 h-3 w-3" />
                  )}
                  <span>{kpi.change.replace(/^[+-]/, "")}</span>
                </div>
              )}
            </div>
            <div className="text-xs text-gray-400">{kpi.subtitle}</div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

