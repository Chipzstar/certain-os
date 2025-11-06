"use client";

import { RiDownloadLine, RiRefreshLine } from "@remixicon/react";
import { FileText, MoreVertical } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import {
  TimeFilterSelect,
  getDateRangeFromFilter,
} from "~/components/time-filter-select";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { ONE_MINUTE_IN_MS } from "~/lib/constants";
import { type TimeRange } from "~/lib/types";
import { api, type RouterOutputs } from "~/trpc/react";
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
  const [isSyncing, setIsSyncing] = useState(false);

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

  // Mutation for triggering call sync
  const triggerSyncMutation = api.calls.triggerSync.useMutation();

  // tRPC utils for invalidating queries
  const utils = api.useUtils();

  // Handler for syncing all team members' calls
  async function handleSyncAllCalls() {
    if (isSyncing || teamMembers.length === 0) return;

    setIsSyncing(true);
    let successCount = 0;
    let failCount = 0;

    toast.info(`Starting call sync for ${teamMembers.length} team member${teamMembers.length > 1 ? "s" : ""}...`);

    // Sync each team member sequentially
    for (const member of teamMembers) {
      try {
        await triggerSyncMutation.mutateAsync({
          bdrId: member.id,
        });
        successCount++;
        toast.success(`Synced calls for ${member.name ?? member.email}`);
      } catch (error) {
        failCount++;
        toast.error(
          `Failed to sync calls for ${member.name ?? member.email}: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    setIsSyncing(false);

    // Show final summary
    if (successCount > 0) {
      toast.success(
        `Call sync complete! ${successCount} successful, ${failCount} failed`
      );

      // Invalidate queries to fetch fresh data
      await utils.calls.getCalls.invalidate();
      await utils.calls.getCallStats.invalidate();
    } else {
      toast.error("All call syncs failed");
    }
  }

  return (
    <main className="relative min-h-screen w-full py-8 pr-4">
      <div className="mb-4 flex items-center justify-between pl-4">
        <h2 className="text-lg font-semibold text-gray-900">Your Calls</h2>
        <div className="flex items-center gap-3">
          <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
          <GenerateReportDialog context="calls" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open actions menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleSyncAllCalls}
                disabled={isSyncing || teamMembers.length === 0}
              >
                <RiRefreshLine
                  className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`}
                />
                {isSyncing ? "Syncing..." : "Sync Calls"}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/reports" className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  View Reports
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <RiDownloadLine className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <CallsKPISection
        callStats={callStats ?? initialCallStats}
        timeFilter={timeFilter}
        isLoading={statsLoading}
      />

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
