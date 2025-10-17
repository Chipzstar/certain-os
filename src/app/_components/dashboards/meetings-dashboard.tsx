"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
} from "../meetings";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";
import { type RouterOutputs } from "~/trpc/react";

type Meetings = RouterOutputs["meetings"]["getMeetings"];
type MeetingStats = RouterOutputs["meetings"]["getMeetingStats"];

interface MeetingsDashboardProps {
  initialMeetings: Meetings;
  meetingStats: MeetingStats;
}

export function MeetingsDashboard({ initialMeetings, meetingStats }: MeetingsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);

  // Fetch meetings data for the upcoming meetings section
  const { data: meetingsData, isLoading: meetingsLoading } = api.meetings.getMeetings.useQuery(
    {
      bdrId: bdrFilter,
      limit: 50,
      offset: 0,
    },
    {
      initialData: initialMeetings,
    }
  );

  return (
    <main className="relative min-h-screen w-full p-8">
      <MeetingsKPISection meetingStats={meetingStats} />
      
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
        meetings={meetingsData ?? initialMeetings} 
        isLoading={meetingsLoading}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
      />
    </main>
  );
}

