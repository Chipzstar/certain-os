import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
  DiscoveryMeetingFeedbackSection,
} from "../meetings";

export function MeetingsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <MeetingsKPISection />
      <UpcomingMeetingsSection />
      <DiscoveryMeetingFeedbackSection />
    </main>
  );
}

