import { redirect } from "next/navigation";
import { HydrateClient } from "~/trpc/server";
import { InviteSignInForm } from "./invite-sign-in-form";

interface InviteSignInPageProps {
  searchParams: Promise<{
    inviteId?: string;
    email?: string;
    teamName?: string;
  }>;
}

export default async function InviteSignInPage({ searchParams }: InviteSignInPageProps) {
  const { inviteId, email, teamName } = await searchParams;

  // Validate required parameters
  if (!inviteId || !email || !teamName) {
    redirect("/invite/invalid");
  }

  return (
    <HydrateClient>
      <InviteSignInForm
        inviteId={inviteId}
        email={email}
        teamName={teamName}
      />
    </HydrateClient>
  );
}
