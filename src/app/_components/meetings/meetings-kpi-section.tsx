"use client";

import {
  RiArrowDownLine,
  RiArrowUpLine,
  RiInformationLine,
} from "@remixicon/react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";
import { type TimeRange } from "~/lib/types";
import { getComparisonSubtitle } from "~/lib/utils";
import { type RouterOutputs } from "~/trpc/react";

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
  meetingStats: RouterOutputs["meetings"]["getMeetingStats"];
  timeFilter: TimeRange;
  isLoading?: boolean;
}

export function MeetingsKPISection({
  meetingStats,
  timeFilter,
  isLoading = false,
}: MeetingsKPISectionProps) {
  // Use show rate from API
  const showRate = Math.round(meetingStats.showRate);

  // Helper to format change percentage
  const formatChange = (change?: { value: number; isPositive: boolean }) => {
    if (!change) return null;
    return {
      value: `${change.value.toFixed(1)}%`,
      type: change.isPositive ? ("positive" as const) : ("negative" as const),
    };
  };

  // Get changes from API or use defaults
  const totalMeetingsChange = formatChange(meetingStats.changes?.totalMeetings);
  const completedChange = formatChange(meetingStats.changes?.completed);
  const scheduledChange = formatChange(meetingStats.changes?.scheduled);
  const noShowsChange = formatChange(meetingStats.changes?.noShows);
  const showRateChange = formatChange(meetingStats.changes?.showRate);

  // Get dynamic subtitle based on time filter
  const comparisonSubtitle = getComparisonSubtitle(timeFilter);

  const kpiData: MeetingKPI[] = [
    {
      title: "Total Meetings",
      value: meetingStats.totalMeetings.toString(),
      change: totalMeetingsChange?.value ?? "0.0%",
      changeType: totalMeetingsChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition:
          "Total number of meetings across all statuses (scheduled, completed, cancelled, no-shows).",
        formula: "Sum of all meetings in the selected time period",
        whyItMatters:
          "This is your overall meeting volume and a key indicator of pipeline activity. Tracking total meetings helps assess outreach effectiveness and workload distribution.",
      },
    },
    {
      title: "Completed",
      value: meetingStats.completed.toString(),
      change: completedChange?.value ?? "0.0%",
      changeType: completedChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition:
          "Number of meetings that were successfully completed with the prospect.",
        formula: "Count of meetings with status = 'completed'",
        whyItMatters:
          "Completed meetings represent actual conversations with prospects. This metric directly correlates with pipeline progression and opportunity creation.",
      },
    },
    {
      title: "Scheduled",
      value: meetingStats.scheduled.toString(),
      change: scheduledChange?.value ?? "0.0%",
      changeType: scheduledChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Number of meetings currently scheduled for future dates.",
        formula:
          "Count of meetings with status = 'scheduled' and date >= today",
        whyItMatters:
          "This represents your forward-looking pipeline. A healthy number of scheduled meetings ensures consistent prospect engagement and predictable workflow.",
      },
    },
    {
      title: "No-Shows",
      value: meetingStats.noShows.toString(),
      change: noShowsChange?.value ?? "0.0%",
      changeType: noShowsChange?.type === "positive" ? "negative" : "positive", // Invert: fewer no-shows is positive
      subtitle: comparisonSubtitle,
      calculation: {
        definition:
          "Number of meetings where prospects who accepted the invitation did not show up.",
        formula: "Count of meetings with status = 'no-show'",
        whyItMatters:
          "No-shows represent missed opportunities and wasted time. Tracking this metric helps identify patterns in prospect behavior, qualification issues, or scheduling problems. Lower numbers indicate better prospect engagement and meeting preparation.",
      },
    },
    {
      title: "Show Rate",
      value: `${showRate}%`,
      change: showRateChange?.value ?? "0.0%",
      changeType: showRateChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition:
          "Percentage of meetings where prospects who accepted the invitation actually showed up.",
        formula:
          "(Completed Meetings with Accepted Attendees / (Completed + No-Show Meetings with Accepted Attendees)) × 100",
        whyItMatters:
          "High show rates indicate quality prospect engagement and effective meeting preparation. This metric only counts meetings where at least one prospect attendee (excluding the BDR/organizer) accepted the invitation, providing a more accurate measure of actual prospect commitment. Low rates may signal poor qualification, timing issues, or lack of follow-up reminders.",
      },
    },
  ];

  return (
    <section className="rounded-t-lg border border-gray-200 bg-white px-4 py-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-7">
        {kpiData.map((kpi, index) => (
          <div
            key={index}
            className="relative flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white p-3"
          >
            <div className="mb-2 flex items-start justify-between">
              <h3 className="text-sm font-medium text-gray-700">{kpi.title}</h3>
              <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <button className="rounded-full p-0.5 hover:bg-gray-100">
                    <RiInformationLine className="h-3 w-3 text-gray-400 hover:text-gray-600" />
                  </button>
                </HoverCardTrigger>
                <HoverCardContent className="w-80" align="end">
                  <div className="space-y-3">
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">
                        Definition
                      </h4>
                      <p className="text-xs text-gray-600">
                        {kpi.calculation.definition}
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">
                        How It&apos;s Calculated
                      </h4>
                      <p className="font-mono text-xs text-gray-600">
                        {kpi.calculation.formula}
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-1 text-sm font-semibold text-gray-900">
                        Why It Matters
                      </h4>
                      <p className="text-xs text-gray-600">
                        {kpi.calculation.whyItMatters}
                      </p>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
            <div className="mt-auto space-y-1.5">
              <div>
                <span className="text-xl font-bold text-gray-900">
                  {kpi.value}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">
                  {kpi.subtitle}
                </span>
                <div
                  className={`flex items-center text-[10px] font-medium ${
                    kpi.changeType === "positive"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {kpi.changeType === "positive" ? (
                    <RiArrowUpLine className="mr-0.5 h-2.5 w-2.5" />
                  ) : (
                    <RiArrowDownLine className="mr-0.5 h-2.5 w-2.5" />
                  )}
                  <span>{kpi.change.replace(/^[+-]/, "")}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
