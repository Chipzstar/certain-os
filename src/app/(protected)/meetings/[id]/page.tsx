import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { MeetingDetailPage } from "~/app/_components/meetings/meeting-detail-page";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { logger } from "~/lib/logger";
import { TRPCError } from "@trpc/server";

interface MeetingDetailRouteProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Meeting Details | CertainAI",
  description: "View detailed meeting insights and analytics",
};

export default async function MeetingDetailRoute({
  params,
}: MeetingDetailRouteProps) {
  const paramsData = await params;
  const id = paramsData.id;

  // Check if user is authenticated
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch meeting data
  let meeting;
  try {
    meeting = await api.meetings.getMeetingById({ id });
  } catch (error) {
    if (error instanceof TRPCError && error.code === "NOT_FOUND") {
      logger.error(`Meeting not found: ${id}`);
      notFound();
    }
    throw new Error(`Failed to fetch meeting: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Perform initial server-side validation if recording URL exists
  let initialRecordingValid = false;
  if (meeting.recordingUrl) {
    try {
      const validationResult = await api.meetings.validateRecordingUrl({
        recordingUrl: meeting.recordingUrl,
      });
      initialRecordingValid = Boolean(validationResult.valid);
    } catch (error) {
      console.error("Failed to validate recording URL on server", error);
    }
  }

  return (
    <HydrateClient>
      <MeetingDetailPage
        meeting={meeting}
        initialRecordingUrl={meeting.recordingUrl}
        initialRecordingValid={initialRecordingValid}
      />
    </HydrateClient>
  );
}
