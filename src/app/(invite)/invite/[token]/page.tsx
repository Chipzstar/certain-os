import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "~/server/db";
import { team, teamInvite, user } from "~/server/db/schema";
import { HydrateClient } from "~/trpc/server";
import { InviteAcceptancePage } from "./invite-acceptance-page";

interface InvitePageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;

  // Get invite details
  const [inviteData] = await db
    .select({
      id: teamInvite.id,
      email: teamInvite.email,
      status: teamInvite.status,
      expiresAt: teamInvite.expiresAt,
      teamId: teamInvite.teamId,
      invitedBy: teamInvite.invitedBy,
      teamName: team.name,
      inviterName: user.name,
      inviterEmail: user.email,
    })
    .from(teamInvite)
    .leftJoin(team, eq(teamInvite.teamId, team.id))
    .leftJoin(user, eq(teamInvite.invitedBy, user.id))
    .where(eq(teamInvite.token, token))
    .limit(1);

  if (!inviteData) {
    redirect("/invite/invalid");
  }

  // Check if invite is expired
  if (new Date() > inviteData.expiresAt) {
    redirect("/invite/expired");
  }

  // Check if invite is already accepted or rejected
  if (inviteData.status !== "pending") {
    redirect("/invite/already-processed");
  }

  return (
    <HydrateClient>
      <InviteAcceptancePage
        invite={{
          id: inviteData.id,
          email: inviteData.email,
          teamName: inviteData.teamName ?? "Unknown Team",
          invitedBy: {
            name: inviteData.inviterName ?? "Unknown",
            email: inviteData.inviterEmail ?? "",
          },
          expiresAt: inviteData.expiresAt,
        }}
      />
    </HydrateClient>
  );
}
