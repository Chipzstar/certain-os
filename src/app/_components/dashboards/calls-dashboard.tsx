"use client";

import { FileText } from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { type TimeRange } from "~/lib/types";
import { api, type RouterOutputs } from "~/trpc/react";
import {
  TimeFilterSelect,
  getDateRangeFromFilter,
} from "~/components/time-filter-select";
import { ONE_MINUTE_IN_MS } from "~/lib/constants";
import { CallsKPISection, CallsTable } from "../calls";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];
type Call = RouterOutputs["calls"]["getCalls"][number];
type CallStats = RouterOutputs["calls"]["getCallStats"];
type CallInsights = RouterOutputs["calls"]["getCallInsights"]["insights"];

interface CallsDashboardProps {
  calls: Call[];
  teamMembers: TeamMember[];
  initialCallStats: CallStats;
  callInsights: CallInsights;
}

export function CallsDashboard({
  calls: initialCalls,
  teamMembers,
  initialCallStats,
}: CallsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<TimeRange>("30d");

  // Get date range from time filter - memoize to prevent recreating Date objects
  const { startDate, endDate } = useMemo(
    () => getDateRangeFromFilter(timeFilter),
    [timeFilter],
  );

  // Fetch calls data with filters and caching
  const { data: callsData, isLoading: callsLoading } =
    api.calls.getCalls.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
        limit: 50,
        offset: 0,
      },
      {
        // initialData: initialCalls,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
      },
    );

  // Fetch call statistics with filters and caching
  const { data: callStats, isLoading: statsLoading } =
    api.calls.getCallStats.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
      },
      {
        initialData: initialCallStats,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
        gcTime: ONE_MINUTE_IN_MS * 10, // Keep in cache for 10 minutes
      },
    );

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Calls</h2>
          <p className="mt-1 text-sm text-gray-600">
            View and analyze all your calls and their performance metrics
          </p>
        </div>
        <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
      </div>

      <CallsKPISection
        callStats={callStats ?? initialCallStats}
        isLoading={statsLoading}
      />

      <div className="mb-8 flex items-center justify-end gap-3">
        <Link href="/calls/reports">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            View Reports
          </Button>
        </Link>
        <GenerateReportDialog context="home" />
      </div>

      <CallsTable
        key={bdrFilter}
        teamMembers={teamMembers}
        calls={callsData ?? initialCalls}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
        isLoading={callsLoading}
      />
    </main>
  );
}
