import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { MeetingDetailPage } from "~/app/_components/meetings/meeting-detail-page";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { revalidatePath } from "next/cache";

interface MeetingDetailRouteProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Meeting Details | CertainAI",
  description: "View detailed meeting insights and analytics",
};

// Helper function to validate video URL
async function validateVideo(url: string): Promise<{ valid: boolean; contentType?: string | null; error?: string }> {
  try {
    const resp = await fetch(url, { method: 'HEAD' }); // or method: 'GET'
    const contentType = resp.headers.get('Content-Type');
    if (resp.ok && contentType?.startsWith('video/')) {
      return { valid: true, contentType };
    } else {
      return { valid: false, contentType };
    }
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : String(err) };
  }
}


export default async function MeetingDetailRoute({
  params,
}: MeetingDetailRouteProps) {
  const paramsData = await params;
  const id = paramsData.id;
  let isValidRecording = false;

  // Check if user is authenticated
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch meeting data
  const meeting = await api.meetings.getMeetingById({ id });
  
  if (meeting.recordingUrl) {
    void validateVideo(meeting.recordingUrl).then(({valid}) => {
      isValidRecording = valid;
      if (!isValidRecording) {
        // refresh the recording url
        void api.meetings.refreshRecordingUrl({ meetingId: meeting.id }).then(() => {
          isValidRecording = true;
        });
      }
    });
  }

  // void revalidatePath(`/meetings/${id}`);

  return (
    <HydrateClient>
      <MeetingDetailPage meeting={meeting} isValidRecording={isValidRecording} />
    </HydrateClient>
  );
}
