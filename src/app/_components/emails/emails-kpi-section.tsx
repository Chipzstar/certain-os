"use client";

import { RiArrowUpLine, RiArrowDownLine, RiInformationLine } from "@remixicon/react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";
import { type TimeRange } from "~/lib/types";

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

interface EmailsKPISectionProps {
  emailStats: {
    totalConversations: number;
    activeConversations: number;
    totalMessages: number;
    sentMessages: number;
    receivedMessages: number;
    unreadMessages: number;
    avgResponseTime: number;
    byIntent: Record<string, number>;
    bySentiment: Record<string, number>;
    byUrgency: Record<string, number>;
    responseRate: number;
    sentimentScore: number;
    changes?: {
      responseRate: { value: number; isPositive: boolean };
      avgResponseTime: { value: number; isPositive: boolean };
      activeConversations: { value: number; isPositive: boolean };
      sentimentScore: { value: number; isPositive: boolean };
    };
  };
  timeFilter: TimeRange;
  isLoading?: boolean;
}

/**
 * Generate comparison subtitle text based on the selected time filter
 */
function getComparisonSubtitle(timeFilter: TimeRange): string {
  const timeFilterMap: Record<TimeRange, string> = {
    "7d": "vs last 7 days",
    "30d": "vs last 30 days",
    "90d": "vs last 90 days",
    "6m": "vs last 6 months",
    "1y": "vs last year",
    "custom": "vs previous period",
  };

  return timeFilterMap[timeFilter];
}

export function EmailsKPISection({ emailStats, timeFilter, isLoading = false }: EmailsKPISectionProps) {
  // Use metrics from API (already calculated in the router)
  const responseRate = Math.round(emailStats.responseRate);
  const sentimentScore = Math.round(emailStats.sentimentScore);

  // Helper to format change percentage
  const formatChange = (change?: { value: number; isPositive: boolean }) => {
    if (!change) return null;
    return {
      value: `${change.value.toFixed(1)}%`,
      type: change.isPositive ? "positive" as const : "negative" as const,
    };
  };

  // Get changes from API or use defaults
  const responseRateChange = formatChange(emailStats.changes?.responseRate);
  const avgResponseTimeChange = formatChange(emailStats.changes?.avgResponseTime);
  const activeConversationsChange = formatChange(emailStats.changes?.activeConversations);
  const sentimentScoreChange = formatChange(emailStats.changes?.sentimentScore);

  // Get dynamic subtitle based on time filter
  const comparisonSubtitle = getComparisonSubtitle(timeFilter);

  const kpiData: KPIData[] = [
    {
      title: "Response Rate",
      value: `${responseRate}%`,
      change: responseRateChange?.value ?? "0.0%",
      changeType: responseRateChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Percentage of received emails that get a reply from the BDR.",
        formula: "(Number of Sent Messages / Number of Received Messages) × 100",
        whyItMatters: "High response rates indicate strong engagement and follow-through. This metric helps identify when prospects might be slipping through the cracks.",
      },
    },
    {
      title: "Avg Response Time",
      value: `${emailStats.avgResponseTime}h`,
      change: avgResponseTimeChange?.value ?? "0.0%",
      // For response time, decrease is positive (faster response is better)
      changeType: avgResponseTimeChange?.type === "positive" ? "negative" : "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Average time in hours between receiving a prospect email and sending a reply.",
        formula: "Sum of (Reply Timestamp - Received Timestamp) / Number of Replies",
        whyItMatters: "Fast response times show prospects you're attentive and professional. Delays can result in lost opportunities as prospects move on to competitors.",
      },
    },
    {
      title: "Total Threads",
      value: emailStats.activeConversations.toString(),
      change: activeConversationsChange?.value ?? "0.0%",
      changeType: activeConversationsChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "Number of active email conversation threads with prospects.",
        formula: "Count of email threads with status = 'active'",
        whyItMatters: "Tracking active threads helps measure outreach volume and pipeline health. More active threads typically indicate stronger prospecting activity.",
      },
    },
    {
      title: "Sentiment Score",
      value: `${sentimentScore}%`,
      change: sentimentScoreChange?.value ?? "0.0%",
      changeType: sentimentScoreChange?.type ?? "positive",
      subtitle: comparisonSubtitle,
      calculation: {
        definition: "AI-powered score measuring the overall positivity of prospect email responses.",
        formula: "(Positive Sentiment Messages / Total Messages) × 100",
        whyItMatters: "Sentiment score indicates how well messaging resonates with prospects. Low scores may signal need for messaging adjustments or better targeting.",
      },
    },
  ];

  return (
    <section className="px-4 rounded-t-lg bg-white py-3 border-gray-200 border">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
        {kpiData.map((kpi, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-lg border border-stone-200 bg-white p-3"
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
            <div className="mb-1.5">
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
        ))}
      </div>
    </section>
  );
}

