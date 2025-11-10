"use client";

import { FileText, MoreVertical, RefreshCw } from "lucide-react";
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
import { type TimeRange } from "~/lib/types";
import { api, type RouterOutputs } from "~/trpc/react";
import { MeetingsKPISection, UpcomingMeetingsSection } from "../meetings";
import { RiDownloadLine } from "@remixicon/react";
import { ONE_MINUTE_IN_MS } from "~/lib/constants";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];
type Meetings = RouterOutputs["meetings"]["getMeetings"];
type MeetingStats = RouterOutputs["meetings"]["getMeetingStats"];

interface MeetingsDashboardProps {
  initialMeetings: Meetings;
  initialMeetingStats: MeetingStats;
  teamMembers: TeamMember[];
}

export function MeetingsDashboard({
  teamMembers,
  initialMeetings,
  initialMeetingStats,
}: MeetingsDashboardProps) {
  const [timeFilter, setTimeFilter] = useState<TimeRange>("30d");
  const [isSyncing, setIsSyncing] = useState(false);

  // Get date range from time filter - memoize to prevent recreating Date objects
  const { startDate, endDate } = useMemo(
    () => getDateRangeFromFilter(timeFilter),
    [timeFilter],
  );

  // Fetch meeting stats with caching enabled (time filter applies here)
  const { data: meetingStats, isLoading: statsLoading } =
    api.meetings.getMeetingStats.useQuery(
      {
        startDate,
        endDate,
      },
      {
        refetchInterval: 10 * 1000, // 10 seconds
        // initialData: initialMeetingStats,
        // staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
        gcTime: ONE_MINUTE_IN_MS * 10, // Keep in cache for 10 minutes
      },
    );

  // Fetch meetings data for the upcoming meetings section (NO time filter - shows all upcoming)
  const { data: meetingsData, isLoading: meetingsLoading } =
    api.meetings.getMeetings.useQuery(
      {
        startDate,
        endDate,
        limit: 50,
        offset: 0,
      },
      {
        refetchInterval: ONE_MINUTE_IN_MS * 30, // 30 minutes
        // initialData: initialMeetings,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
        // gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
      },
    );

  // Mutation for triggering calendar sync
  const triggerSyncMutation = api.meetings.triggerSync.useMutation();

  // tRPC utils for invalidating queries
  const utils = api.useUtils();

  // Handler for syncing all team members' calendars
  async function handleSyncAllMeetings() {
    if (isSyncing || teamMembers.length === 0) return;

    setIsSyncing(true);
    let successCount = 0;
    let failCount = 0;

    toast.info(
      `Starting calendar sync for ${teamMembers.length} team member${teamMembers.length > 1 ? "s" : ""}...`,
    );

    // Sync each team member sequentially
    for (const member of teamMembers) {
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Sync timeout')), 30000)
        );
        await Promise.race([
          triggerSyncMutation.mutateAsync({
            bdrId: member.id,
          }),
          timeoutPromise,
        ]);
        successCount++;
        toast.success(`Synced calendar for ${member.name ?? member.email}`);
      } catch (error) {
        failCount++;
        toast.error(
          `Failed to sync calendar for ${member.name ?? member.email}: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
        );
      }
    }

    setIsSyncing(false);

    // Show final summary
    if (successCount > 0) {
      toast.success(
        `Calendar sync complete! ${successCount} successful, ${failCount} failed`,
      );

      // Invalidate queries to fetch fresh data
      await utils.meetings.getMeetings.invalidate();
      await utils.meetings.getMeetingStats.invalidate();
    } else {
      toast.error("All calendar syncs failed");
    }
  }

  return (
    <main className="relative min-h-screen w-full py-8 pr-4">
      <div className="mb-4 flex items-center justify-between pl-4">
        <h2 className="text-lg font-semibold text-gray-900">Your Meetings</h2>
        <div className="flex items-center gap-3">
          <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
          <GenerateReportDialog context="meetings" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open actions menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleSyncAllMeetings}
                disabled={isSyncing || teamMembers.length === 0}
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`}
                />
                {isSyncing ? "Syncing..." : "Sync Meetings"}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/reports" className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  View Reports
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <RiDownloadLine className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <MeetingsKPISection
        meetingStats={meetingStats ?? initialMeetingStats}
        timeFilter={timeFilter}
        isLoading={statsLoading}
      />

      <UpcomingMeetingsSection
        teamMembers={teamMembers}
        meetings={meetingsData ?? initialMeetings}
        isLoading={meetingsLoading}
      />
    </main>
  );
}
