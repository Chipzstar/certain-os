import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { api, HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { Button } from "~/components/ui/button";
import { ReportsDataTableWrapper } from "~/components/reports-data-table-wrapper";

export default async function MeetingsReportsPage() {
  // Check if user is authenticated
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch reports data on the server
  const reportsData = await api.reports.getReports({
    context: "meetings",
    limit: 50,
    offset: 0,
  });

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/meetings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meeting Reports</h1>
            <p className="text-muted-foreground mt-1">
              View and download your generated meeting reports
            </p>
          </div>
        </div>
      </div>
      
      <HydrateClient>
        <ReportsDataTableWrapper initialData={reportsData} context="meetings" />
      </HydrateClient>
    </main>
  );
}

