import { RiArrowLeftLine } from "@remixicon/react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AIEmailInsightsSection } from "~/app/_components/emails";
import { Button } from "~/components/ui/button";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { api, HydrateClient } from "~/trpc/server";

export default async function EmailInsightsPage() {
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

  // Fetch email insights
  const emailInsightsData = await api.emails.getInsights({
    limit: 50,
    offset: 0,
  });

  return (
    <>
      <HydrateClient>
        <main className="relative min-h-screen w-full p-8">
          <div className="mb-6">
            <Link href="/emails">
              <Button variant="ghost" size="sm">
                <RiArrowLeftLine className="mr-2 h-4 w-4" />
                Back to Emails
              </Button>
            </Link>
          </div>
          <AIEmailInsightsSection insights={emailInsightsData} />
        </main>
      </HydrateClient>
    </>
  );
}


