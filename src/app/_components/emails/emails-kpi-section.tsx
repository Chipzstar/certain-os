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
  };
}

export function EmailsKPISection({ emailStats }: EmailsKPISectionProps) {
  // Calculate response rate
  const responseRate = emailStats.receivedMessages > 0
    ? Math.round((emailStats.sentMessages / emailStats.receivedMessages) * 100)
    : 0;

  // Calculate sentiment score (percentage of positive sentiment)
  const positiveSentiment = emailStats.bySentiment["positive"] ?? 0;
  const sentimentScore = emailStats.totalMessages > 0
    ? Math.round((positiveSentiment / emailStats.totalMessages) * 100)
    : 0;

  // For now, we'll use mock change percentages since we don't have historical data
  const kpiData: KPIData[] = [
    {
      title: "Response Rate",
      value: `${responseRate}%`,
      change: "5%", // Mock - would need historical comparison
      changeType: responseRate >= 80 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Percentage of received emails that get a reply from the BDR.",
        formula: "(Number of Sent Messages / Number of Received Messages) × 100",
        whyItMatters: "High response rates indicate strong engagement and follow-through. This metric helps identify when prospects might be slipping through the cracks.",
      },
    },
    {
      title: "Avg Response Time",
      value: `${emailStats.avgResponseTime}h`,
      change: "2h", // Mock - would need historical comparison
      changeType: emailStats.avgResponseTime <= 24 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Average time in hours between receiving a prospect email and sending a reply.",
        formula: "Sum of (Reply Timestamp - Received Timestamp) / Number of Replies",
        whyItMatters: "Fast response times show prospects you're attentive and professional. Delays can result in lost opportunities as prospects move on to competitors.",
      },
    },
    {
      title: "Total Threads",
      value: emailStats.activeConversations.toString(),
      change: "8%", // Mock - would need historical comparison
      changeType: "positive",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "Number of active email conversation threads with prospects.",
        formula: "Count of email threads with status = 'active'",
        whyItMatters: "Tracking active threads helps measure outreach volume and pipeline health. More active threads typically indicate stronger prospecting activity.",
      },
    },
    {
      title: "Sentiment Score",
      value: `${sentimentScore}%`,
      change: "3%", // Mock - would need historical comparison
      changeType: sentimentScore >= 60 ? "positive" : "negative",
      subtitle: "vs last 30 days",
      calculation: {
        definition: "AI-powered score measuring the overall positivity of prospect email responses.",
        formula: "(Positive Sentiment Messages / Total Messages) × 100",
        whyItMatters: "Sentiment score indicates how well messaging resonates with prospects. Low scores may signal need for messaging adjustments or better targeting.",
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

