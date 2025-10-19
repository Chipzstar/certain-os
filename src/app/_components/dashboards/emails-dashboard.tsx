"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { api, type RouterOutputs } from "~/trpc/react";
import { EmailsKPISection, EmailThreadsTable } from "../emails";
import {
  TimeFilterSelect,
  getDateRangeFromFilter,
} from "~/components/time-filter-select";
import { type TimeRange } from "~/lib/types";
import { ONE_MINUTE_IN_MS } from "~/lib/constants";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];

type EmailConversation = RouterOutputs["emails"]["getConversations"][number];
type EmailStats = RouterOutputs["emails"]["getEmailStats"];
type EmailInsights = RouterOutputs["emails"]["getInsights"];

interface EmailsDashboardProps {
  teamMembers: TeamMember[];
  initialConversations: EmailConversation[];
  initialEmailStats: EmailStats;
  initialEmailInsights: EmailInsights;
}

export function EmailsDashboard({
  teamMembers,
  initialConversations,
  initialEmailStats,
}: EmailsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<TimeRange>("30d");
  const [intentFilter, setIntentFilter] = useState<
    | "interested"
    | "question"
    | "reschedule"
    | "not-interested"
    | "out-of-office"
    | undefined
  >(undefined);

  // Get date range from time filter - memoize to prevent recreating Date objects
  const { startDate, endDate } = useMemo(
    () => getDateRangeFromFilter(timeFilter),
    [timeFilter]
  );

  // Fetch conversations data with filters and caching
  const { data: conversationsData, isLoading: conversationsLoading } =
    api.emails.getConversations.useQuery(
      {
        bdrId: bdrFilter,
        intent: intentFilter,
        startDate,
        endDate,
        limit: 50,
        offset: 0,
      },
      {
        // placeholderData: initialConversations,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
      }
    );

  // Fetch email statistics with filters and caching
  const { data: emailStats, isLoading: statsLoading } =
    api.emails.getEmailStats.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
      },
      {
        initialData: initialEmailStats,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
        gcTime: ONE_MINUTE_IN_MS * 10, // Keep in cache for 10 minutes
      },
    );

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Emails</h2>
          <p className="mt-1 text-sm text-gray-600">
            View and manage all your email conversations and their performance
            metrics
          </p>
        </div>
        <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
      </div>

      <EmailsKPISection
        emailStats={emailStats ?? initialEmailStats}
        isLoading={statsLoading}
      />

      <div className="mb-8 flex items-center justify-end gap-3">
        <Link href="/emails/reports">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            View Reports
          </Button>
        </Link>
        <GenerateReportDialog context="home" />
      </div>

      <EmailThreadsTable
        key={`${bdrFilter}-${intentFilter}-${timeFilter}`}
        teamMembers={teamMembers}
        conversations={conversationsData ?? initialConversations}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
        intentFilter={intentFilter}
        onIntentFilterChange={setIntentFilter}
        isLoading={conversationsLoading}
      />
    </main>
  );
}
