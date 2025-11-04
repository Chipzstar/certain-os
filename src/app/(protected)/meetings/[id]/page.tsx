import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { MeetingDetailPage } from "~/app/_components/meetings/meeting-detail-page";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";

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
  const meeting = await api.meetings.getMeetingById({ id });

  return (
    <HydrateClient>
      <MeetingDetailPage meeting={meeting} />
    </HydrateClient>
  );
}
