import {
  MeetingsKPISection,
  UpcomingMeetingsSection,
  DiscoveryMeetingFeedbackSection,
} from "./meetings";

export function MeetingsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <MeetingsKPISection />
      <UpcomingMeetingsSection />
      <DiscoveryMeetingFeedbackSection />
    </main>
  );
}

