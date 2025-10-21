import { redirect } from "next/navigation";
import { HydrateClient } from "~/trpc/server";
import { InviteSignupForm } from "./invite-signup-form";

interface InviteSignupPageProps {
  searchParams: Promise<{
    inviteId?: string;
    email?: string;
    teamName?: string;
  }>;
}

export default async function InviteSignupPage({ searchParams }: InviteSignupPageProps) {
  const { inviteId, email, teamName } = await searchParams;

  // Validate required parameters
  if (!inviteId || !email || !teamName) {
    redirect("/invite/invalid");
  }

  return (
    <HydrateClient>
      <InviteSignupForm
        inviteId={inviteId}
        email={email}
        teamName={teamName}
      />
    </HydrateClient>
  );
}
