"use client";

import { useEffect, useMemo, useState } from "react";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { api, type RouterOutputs } from "~/trpc/react";
import {
  EmailsKPISection,
  EmailThreadsTable,
  AIEmailInsightsSection,
} from "../emails";

type EmailConversation = RouterOutputs["emails"]["getConversations"]["conversations"][number];
type EmailStats = RouterOutputs["emails"]["getEmailStats"];
type EmailInsights = RouterOutputs["emails"]["getInsights"]["insights"];

interface EmailsDashboardProps {
  conversations: EmailConversation[];
  emailStats: EmailStats;
  emailInsights: EmailInsights;
}

export function EmailsDashboard({
  conversations: initialConversations,
  emailStats: initialEmailStats,
  emailInsights: initialEmailInsights,
}: EmailsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<
    "last7" | "last30" | "last90" | "quarter"
  >("last30");
  const [intentFilter, setIntentFilter] = useState<string | undefined>(undefined);
  const [showInsights, setShowInsights] = useState(false);

  // Calculate date range based on time filter
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();

    switch (timeFilter) {
      case "last7":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "last30":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "last90":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "quarter":
        // Calculate start of current quarter
        const currentMonth = endDate.getMonth();
        const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
        startDate.setMonth(quarterStartMonth);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
    }

    return { startDate, endDate };
  }, [timeFilter]);

  // Fetch conversations data with filters
  const { data: conversationsData } = api.emails.getConversations.useQuery(
    {
      bdrId: bdrFilter,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      limit: 50,
      offset: 0,
    },
    {
      initialData: {
        conversations: initialConversations,
        total: initialConversations.length,
      },
    },
  );

  // Fetch email statistics with filters
  const { data: emailStats } = api.emails.getEmailStats.useQuery(
    {
      bdrId: bdrFilter,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
    },
    {
      initialData: initialEmailStats,
    },
  );

  // Fetch email insights with filters
  const { data: emailInsightsData } = api.emails.getInsights.useQuery(
    {
      bdrId: bdrFilter,
      limit: 10,
      offset: 0,
    },
    {
      initialData: {
        insights: initialEmailInsights,
        total: initialEmailInsights.length,
      },
    },
  );

  useEffect(() => {
    console.log("conversationsData changed");
    console.log(conversationsData.conversations.length);
  }, [conversationsData]);

  return (
    <main className="relative min-h-screen w-full p-8">
      <EmailsKPISection emailStats={emailStats} />

      <div className="mb-8 flex items-center justify-end gap-3">
        <Button 
          variant={showInsights ? "default" : "outline"}
          onClick={() => setShowInsights(!showInsights)}
        >
          {showInsights ? "View Threads" : "View Insights"}
        </Button>
        <GenerateReportDialog context="home" />
      </div>

      {showInsights ? (
        <AIEmailInsightsSection insights={emailInsightsData.insights} />
      ) : (
        <EmailThreadsTable
          conversations={conversationsData.conversations}
          bdrFilter={bdrFilter}
          onBdrFilterChange={setBdrFilter}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          intentFilter={intentFilter}
          onIntentFilterChange={setIntentFilter}
        />
      )}
    </main>
  );
}

