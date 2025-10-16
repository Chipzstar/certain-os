"use client";

import { useState } from "react";
import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
  DiscoveryMeetingFeedbackSection,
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
  const [showInsights, setShowInsights] = useState(false);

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
        <Button 
          variant={showInsights ? "default" : "outline"}
          onClick={() => setShowInsights(!showInsights)}
        >
          {showInsights ? "View Upcoming" : "View Insights"}
        </Button>
        <GenerateReportDialog context="home" />
      </div>
      
      {showInsights ? (
        <DiscoveryMeetingFeedbackSection initialMeetings={initialMeetings} />
      ) : (
        <UpcomingMeetingsSection 
          meetings={meetingsData ?? initialMeetings} 
          isLoading={meetingsLoading}
          bdrFilter={bdrFilter}
          onBdrFilterChange={setBdrFilter}
        />
      )}
    </main>
  );
}

