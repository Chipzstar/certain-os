"use client";

import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";
import { type TimeRange } from "~/lib/types";
import { getComparisonSubtitle } from "~/lib/utils";

interface KPIData {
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

interface CallsKPISectionProps {
  callStats: {
    totalCalls: number;
    inbound: number;
    outbound: number;
    connected: number;
    voicemail: number;
    noAnswer: number;
    avgDuration: number;
    connectRate: number;
    byOutcome: Record<string, number>;
    byPurpose: Record<string, number>;
    bySentiment: Record<string, number>;
    avgTalkTime: number;
    avgListenTime: number;
    talkToListenRatio: number;
    callToMeetingRate: number;
    qualityScore: number;
    followUpEffectiveness: number;
    changes?: {
      connectRate: { value: number; isPositive: boolean };
      callToMeetingRate: { value: number; isPositive: boolean };
      qualityScore: { value: number; isPositive: boolean };
      followUpEffectiveness: { value: number; isPositive: boolean };
    };
  };
  timeFilter: TimeRange;
  isLoading?: boolean;
}

export function CallsKPISection({ callStats, timeFilter, isLoading = false }: CallsKPISectionProps) {
  // Use metrics from API (already calculated in the router)
  const callToMeetingRate = Math.round(callStats.callToMeetingRate);
  const qualityScore = Math.round(callStats.qualityScore);
  const followUpEffectiveness = Math.round(callStats.followUpEffectiveness);

  // Helper to format change percentage
  const formatChange = (change?: { value: number; isPositive: boolean }) => {
    if (!change) return null;
    return {
      value: `${change.value.toFixed(1)}%`,
      type: change.isPositive ? "positive" as const : "negative" as const,
    };
  };

  // Get changes from API or use defaults
  const connectRateChange = formatChange(callStats.changes?.connectRate);
  const callToMeetingRateChange = formatChange(callStats.changes?.callToMeetingRate);
  const qualityScoreChange = formatChange(callStats.changes?.qualityScore);
  const followUpEffectivenessChange = formatChange(callStats.changes?.followUpEffectiveness);

  // Get dynamic subtitle based on time filter
  const comparisonSubtitle = getComparisonSubtitle(timeFilter);

  const kpiData: KPIData[] = [
    {
      title: "Call-to-Connection Rate",
      value: `${callStats.connectRate}%`,
      change: connectRateChange?.value ?? "0.0%",
      changeType: connectRateChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Percentage of outbound calls that successfully connect with the intended contact (live conversation).",
        formula: "(Number of Connected Calls / Total Outbound Calls) × 100",
        whyItMatters: "A low connection rate may indicate poor contact data quality, wrong timing, or ineffective calling strategies. Improving this metric directly increases your opportunity to engage prospects.",
      },
    },
    {
      title: "Call-to-Meeting Rate",
      value: `${callToMeetingRate}%`,
      change: callToMeetingRateChange?.value ?? "0.0%",
      changeType: callToMeetingRateChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Percentage of connected calls that result in a scheduled meeting or demo.",
        formula: "(Number of Meetings Booked / Number of Connected Calls) × 100",
        whyItMatters: "This metric reflects the effectiveness of your call script, value proposition, and qualification process. Higher rates indicate better sales techniques and stronger messaging.",
      },
    },
    {
      title: "Cold Call Quality",
      value: `${qualityScore}%`,
      change: qualityScoreChange?.value ?? "0.0%",
      changeType: qualityScoreChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "AI-powered score evaluating call quality based on key conversation elements like discovery questions, value articulation, and engagement.",
        formula: "Weighted score of: Discovery questions (30%) + Value articulation (25%) + Objection handling (20%) + Engagement level (15%) + Next step clarity (10%)",
        whyItMatters: "High-quality calls lead to better conversion rates and stronger pipeline. This score helps identify coaching opportunities and best practices to replicate across the team.",
      },
    },
    {
      title: "Follow-up Effectiveness",
      value: `${followUpEffectiveness}%`,
      change: followUpEffectivenessChange?.value ?? "0.0%",
      changeType: followUpEffectivenessChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Measures how effectively follow-up actions after calls lead to prospect engagement and progression.",
        formula: "(Positive Responses to Follow-ups / Total Follow-up Actions) × 100",
        whyItMatters: "Strong follow-up effectiveness indicates good call notes, timely action, and relevant messaging. This metric helps ensure no opportunities are lost due to poor follow-through.",
      },
    },
  ];

  return (
    <section className="px-4 rounded-t-lg bg-white py-3 border-gray-200 border">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
        {kpiData.map((kpi, index) => (
          <div
            key={index}
            className="relative flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white p-3"
          >
            <div className="mb-2 flex items-start justify-between">
              <h3 className="text-sm font-medium text-gray-700">
                {kpi.title}
              </h3>
              <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <button className="rounded-full p-0.5 hover:bg-gray-100">
                    <RiInformationLine className="h-3 w-3 text-gray-400 hover:text-gray-600" />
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
            <div className="mt-auto space-y-1.5">
              <div>
                {isLoading ? (
                  <div className="h-7 w-16 animate-pulse rounded bg-gray-200" />
                ) : (
                  <span className="text-xl font-bold text-gray-900">{kpi.value}</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">{kpi.subtitle}</span>
                {isLoading ? (
                  <div className="h-4 w-10 animate-pulse rounded bg-gray-200" />
                ) : (
                  <div className={`flex items-center text-[10px] font-medium ${
                    kpi.changeType === "positive" ? "text-green-600" : "text-red-600"
                  }`}>
                    {kpi.changeType === "positive" ? (
                      <RiArrowUpLine className="mr-0.5 h-2.5 w-2.5" />
                    ) : (
                      <RiArrowDownLine className="mr-0.5 h-2.5 w-2.5" />
                    )}
                    <span>{kpi.change.replace(/^[+-]/, "")}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
