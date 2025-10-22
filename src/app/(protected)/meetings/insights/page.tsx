import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AICopilot } from "~/app/_components";
import { DiscoveryMeetingFeedbackSection } from "~/app/_components/meetings";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { Button } from "~/components/ui/button";
import { RiArrowLeftLine } from "@remixicon/react";
import Link from "next/link";

export default async function MeetingInsightsPage() {
  // Check if user is a BDM (manager)
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Check if user manages any teams (is a BDM)
  const managedTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, session.user.id));

  const isManager = managedTeams.length > 0;
  const isAdmin = session.user.role === "admin";

  // Redirect non-BDMs to integrations page
  if (!isManager && !isAdmin) {
    redirect("/integrations");
  }

  // Fetch completed discovery meetings for insights
  const meetingsData = await api.meetings.getMeetings({
    status: "completed",
    meetingType: "discovery",
    limit: 50,
    offset: 0,
  });

  return (
    <>
      <HydrateClient>
        <main className="relative min-h-screen w-full p-8">
          <div className="mb-6">
            <Link href="/meetings">
              <Button variant="ghost" size="sm">
                <RiArrowLeftLine className="mr-2 h-4 w-4" />
                Back to Meetings
              </Button>
            </Link>
          </div>
          <DiscoveryMeetingFeedbackSection initialMeetings={meetingsData} />
        </main>
      </HydrateClient>
      <AICopilot />
    </>
  );
}


