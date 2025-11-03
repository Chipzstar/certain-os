import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { UnifiedReportsView } from "~/components/unified-reports-view";

export default async function ReportsPage() {
  // Check if user is authenticated
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch all reports data on the server (without context filter to get all)
  const [meetingsReports, callsReports, emailsReports] = await Promise.all([
    api.reports.getReports({
      context: "meetings",
      limit: 50,
      offset: 0,
    }),
    api.reports.getReports({
      context: "calls",
      limit: 50,
      offset: 0,
    }),
    api.reports.getReports({
      context: "emails",
      limit: 50,
      offset: 0,
    }),
  ]);

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground mt-1">
          View and download your generated reports across all contexts
        </p>
      </div>
      
      <HydrateClient>
        <UnifiedReportsView 
          initialMeetingsReports={meetingsReports}
          initialCallsReports={callsReports}
          initialEmailsReports={emailsReports}
        />
      </HydrateClient>
    </main>
  );
}






