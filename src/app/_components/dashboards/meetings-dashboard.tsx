import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
  DiscoveryMeetingFeedbackSection,
} from "../meetings";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

import { type RouterOutputs } from "~/trpc/react";

type Meetings = RouterOutputs["meetings"]["getMeetings"]["meetings"];
type MeetingStats = RouterOutputs["meetings"]["getMeetingStats"];

interface MeetingsDashboardProps {
  meetings: Meetings;
  meetingStats: MeetingStats;
}

export function MeetingsDashboard({ meetings, meetingStats }: MeetingsDashboardProps) {
  return (
    <main className="relative min-h-screen w-full p-8">
      <MeetingsKPISection meetingStats={meetingStats} />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="home" />
      </div>
      
      <UpcomingMeetingsSection meetings={meetings} />
      <DiscoveryMeetingFeedbackSection meetings={meetings} />
    </main>
  );
}

