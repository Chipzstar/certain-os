import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
  DiscoveryMeetingFeedbackSection,
} from "../meetings";
import { GenerateReportDialog } from "~/components/generate-report-dialog";

export function MeetingsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <MeetingsKPISection />
      
      <div className="mb-8 flex items-center justify-end">
        <GenerateReportDialog context="home" />
      </div>
      
      <UpcomingMeetingsSection />
      <DiscoveryMeetingFeedbackSection />
    </main>
  );
}

