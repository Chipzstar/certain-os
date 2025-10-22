"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { MeetingsKPISection, UpcomingMeetingsSection } from "../meetings";
import {
  TimeFilterSelect,
  getDateRangeFromFilter,
} from "~/components/time-filter-select";
import { type TimeRange } from "~/lib/types";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";
import { type RouterOutputs } from "~/trpc/react";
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
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<TimeRange>("30d");

  // Get date range from time filter - memoize to prevent recreating Date objects
  const { startDate, endDate } = useMemo(
    () => getDateRangeFromFilter(timeFilter),
    [timeFilter]
  );

  // Fetch meeting stats with caching enabled
  const { data: meetingStats, isLoading: statsLoading } =
    api.meetings.getMeetingStats.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
      },
      {
        initialData: initialMeetingStats,
        staleTime: 5 * 60 * 1000, // Cache for 5 minutes
        gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
      },
    );

  // Fetch meetings data for the upcoming meetings section
  const { data: meetingsData, isLoading: meetingsLoading } =
    api.meetings.getMeetings.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
        limit: 50,
        offset: 0,
      },
      {
        // initialData: initialMeetings,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
      },
    );

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Meetings</h2>
          <p className="mt-1 text-sm text-gray-600">
            View and manage all your meetings and their KPIs
          </p>
        </div>
        <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
      </div>

      <MeetingsKPISection
        meetingStats={meetingStats ?? initialMeetingStats}
        isLoading={statsLoading}
      />

      <div className="mb-8 flex items-center justify-end gap-3">
        <Link href="/meetings/reports">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            View Reports
          </Button>
        </Link>
        <GenerateReportDialog context="home" />
      </div>

      <UpcomingMeetingsSection
        teamMembers={teamMembers}
        meetings={meetingsData ?? initialMeetings}
        isLoading={meetingsLoading}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
      />
    </main>
  );
}
