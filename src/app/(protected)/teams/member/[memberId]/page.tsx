import { notFound, redirect } from "next/navigation";
import { db } from "~/server/db";
import { team, teamMember } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { MemberDetailsPage } from "~/app/_components/teams/member-details-page";
import { api } from "~/trpc/server";

interface MemberPageProps {
  params: {
    memberId: string;
  };
}

export default async function MemberPage({ params }: MemberPageProps) {
  const { memberId } = params;

  // Check authentication
  const session = await auth.api.getSession({
    headers: await headers()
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

  // Fetch the specific team member
  const member = await db
    .select()
    .from(teamMember)
    .where(eq(teamMember.id, memberId))
    .limit(1);

  if (!member.length) {
    notFound();
  }

  const teamMemberData = member[0];

  // Fetch member activity data
  const memberActivity = await api.teams.getMemberActivity({ memberId });

  return (
    <MemberDetailsPage 
      member={teamMemberData} 
      activity={memberActivity}
    />
  );
}
