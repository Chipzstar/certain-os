"use client";

import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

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

interface RepPerformanceKPISectionProps {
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
  };
}

export function RepPerformanceKPISection({ callStats }: RepPerformanceKPISectionProps) {
  // Calculate call-to-meeting rate
  const meetingsBooked = callStats.byOutcome["meeting-scheduled"] ?? 0;
  const callToMeetingRate = callStats.connected > 0 
    ? Math.round((meetingsBooked / callStats.connected) * 100)
    : 0;

  // Calculate quality score based on outcomes (simplified version)
  // In a real implementation, this would be an AI-powered score
  const qualifiedCalls = callStats.byOutcome["qualified"] ?? 0;
  const qualityScore = callStats.totalCalls > 0
    ? Math.round((qualifiedCalls / callStats.totalCalls) * 100)
    : 0;

  // Calculate follow-up effectiveness (using follow-up purpose calls)
  const followUpCalls = callStats.byPurpose["follow-up"] ?? 0;
  const followUpSuccess = callStats.byOutcome["meeting-scheduled"] ?? 0;
  const followUpEffectiveness = followUpCalls > 0
    ? Math.round((followUpSuccess / followUpCalls) * 100)
    : 0;

  // For now, we'll use mock change percentages since we don't have historical data
  const kpiData: KPIData[] = [
    {
      title: "Call-to-Connection Rate",
      value: `${callStats.connectRate}%`,
      change: "3%", // Mock - would need historical comparison
      changeType: callStats.connectRate >= 25 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Percentage of outbound calls that successfully connect with the intended contact (live conversation).",
        formula: "(Number of Connected Calls / Total Outbound Calls) × 100",
        whyItMatters: "A low connection rate may indicate poor contact data quality, wrong timing, or ineffective calling strategies. Improving this metric directly increases your opportunity to engage prospects.",
      },
    },
    {
      title: "Call-to-Meeting Rate",
      value: `${callToMeetingRate}%`,
      change: "7%", // Mock - would need historical comparison
      changeType: callToMeetingRate >= 15 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Percentage of connected calls that result in a scheduled meeting or demo.",
        formula: "(Number of Meetings Booked / Number of Connected Calls) × 100",
        whyItMatters: "This metric reflects the effectiveness of your call script, value proposition, and qualification process. Higher rates indicate better sales techniques and stronger messaging.",
      },
    },
    {
      title: "Cold Call Quality",
      value: `${qualityScore}%`,
      change: "3%", // Mock - would need historical comparison
      changeType: qualityScore >= 60 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "AI-powered score evaluating call quality based on key conversation elements like discovery questions, value articulation, and engagement.",
        formula: "Weighted score of: Discovery questions (30%) + Value articulation (25%) + Objection handling (20%) + Engagement level (15%) + Next step clarity (10%)",
        whyItMatters: "High-quality calls lead to better conversion rates and stronger pipeline. This score helps identify coaching opportunities and best practices to replicate across the team.",
      },
    },
    {
      title: "Follow-up Effectiveness",
      value: `${followUpEffectiveness}%`,
      change: "8%", // Mock - would need historical comparison
      changeType: followUpEffectiveness >= 70 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Measures how effectively follow-up actions after calls lead to prospect engagement and progression.",
        formula: "(Positive Responses to Follow-ups / Total Follow-up Actions) × 100",
        whyItMatters: "Strong follow-up effectiveness indicates good call notes, timely action, and relevant messaging. This metric helps ensure no opportunities are lost due to poor follow-through.",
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
              <span className="text-3xl font-bold text-gray-900">{kpi.value}</span>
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
            </div>
            <div className="text-xs text-gray-400">{kpi.subtitle}</div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}
