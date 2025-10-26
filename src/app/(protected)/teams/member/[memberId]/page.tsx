import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { MemberDetailsPage } from "~/app/_components/teams/member-details-page";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { api, HydrateClient } from "~/trpc/server";

interface MemberPageProps {
  params: Promise<{
    memberId: Promise<string>;
  }>;
}

export default async function MemberPage({ params }: MemberPageProps) {
  const paramsData = await params;
  const memberId = await paramsData.memberId;

  // Check authentication
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Check if user manages any teams (is a BDM) or is admin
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

  // Fetch the specific team member and activity data using tRPC
  const [member, memberActivity] = await Promise.all([
    api.teams.getMemberById({ memberId }),
    api.teams.getMemberActivity({ memberId }),
  ]);

  if (!member) {
    notFound();
  }

  return (
    <HydrateClient>
      <MemberDetailsPage member={member} activity={memberActivity} />
    </HydrateClient>
  );
}
