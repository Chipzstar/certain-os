"use client";

import { RiDownloadLine, RiRefreshLine } from "@remixicon/react";
import { FileText, MoreVertical } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import {
  getDateRangeFromFilter,
  TimeFilterSelect,
} from "~/components/time-filter-select";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { ONE_MINUTE_IN_MS } from "~/lib/constants";
import { type TimeRange } from "~/lib/types";
import { api, type RouterOutputs } from "~/trpc/react";
import { EmailsKPISection, EmailThreadsTable } from "../emails";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];

type EmailConversation = RouterOutputs["emails"]["getConversations"][number];
type EmailStats = RouterOutputs["emails"]["getEmailStats"];
type EmailInsights = RouterOutputs["emails"]["getInsights"];

interface EmailsDashboardProps {
  teamMembers: TeamMember[];
  initialConversations: EmailConversation[];
  initialEmailStats: EmailStats;
  initialEmailInsights: EmailInsights;
}

export function EmailsDashboard({
  teamMembers,
  initialConversations,
  initialEmailStats,
}: EmailsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<TimeRange>("30d");
  const [intentFilter, setIntentFilter] = useState<
    | "interested"
    | "question"
    | "reschedule"
    | "not-interested"
    | "out-of-office"
    | undefined
  >(undefined);
  const [isSyncing, setIsSyncing] = useState(false);

  // Get date range from time filter - memoize to prevent recreating Date objects
  const { startDate, endDate } = useMemo(
    () => getDateRangeFromFilter(timeFilter),
    [timeFilter]
  );

  // Fetch conversations data with filters and caching
  const { data: conversationsData, isLoading: conversationsLoading } =
    api.emails.getConversations.useQuery(
      {
        bdrId: bdrFilter,
        intent: intentFilter,
        startDate,
        endDate,
        limit: 50,
        offset: 0,
      },
      {
        // placeholderData: initialConversations,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
      }
    );

  // Fetch email statistics with filters and caching
  const { data: emailStats, isLoading: statsLoading } =
    api.emails.getEmailStats.useQuery(
      {
        bdrId: bdrFilter,
        startDate,
        endDate,
      },
      {
        initialData: initialEmailStats,
        staleTime: ONE_MINUTE_IN_MS * 5, // Cache for 5 minutes
        gcTime: ONE_MINUTE_IN_MS * 10, // Keep in cache for 10 minutes
      },
    );

  // Mutation for triggering email sync
  const triggerSyncMutation = api.emails.triggerSync.useMutation();

  // tRPC utils for invalidating queries
  const utils = api.useUtils();

  // Handler for syncing all team members
  async function handleSyncAllEmails() {
    if (isSyncing || teamMembers.length === 0) return;

    setIsSyncing(true);
    let successCount = 0;
    let failCount = 0;

    toast.info(`Starting email sync for ${teamMembers.length} team member${teamMembers.length > 1 ? "s" : ""}...`);

    // Sync each team member sequentially
    for (const member of teamMembers) {
      try {
        await triggerSyncMutation.mutateAsync({
          bdrId: member.id,
        });
        successCount++;
        toast.success(`Synced emails for ${member.name ?? member.email}`);
      } catch (error) {
        failCount++;
        toast.error(
          `Failed to sync emails for ${member.name ?? member.email}: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    setIsSyncing(false);

    // Show final summary
    if (successCount > 0) {
      toast.success(
        `Email sync complete! ${successCount} successful, ${failCount} failed`
      );

      // Invalidate queries to fetch fresh data
      await utils.emails.getConversations.invalidate();
      await utils.emails.getEmailStats.invalidate();
    } else {
      toast.error("All email syncs failed");
    }
  }

  return (
    <main className="relative min-h-screen w-full py-8 pr-4">
      <div className="mb-4 flex items-center justify-between pl-4">
        <h2 className="text-lg font-semibold text-gray-900">Your Emails</h2>
        <div className="flex items-center gap-3">
          <TimeFilterSelect value={timeFilter} onChange={setTimeFilter} />
          <GenerateReportDialog context="emails" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open actions menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleSyncAllEmails}
                disabled={isSyncing || teamMembers.length === 0}
              >
                <RiRefreshLine
                  className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`}
                />
                {isSyncing ? "Syncing..." : "Sync Emails"}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/reports" className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  View Reports
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <RiDownloadLine className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <EmailsKPISection
        emailStats={emailStats ?? initialEmailStats}
        isLoading={statsLoading}
      />

      <EmailThreadsTable
        key={`${bdrFilter}-${intentFilter}-${timeFilter}`}
        teamMembers={teamMembers}
        conversations={conversationsData ?? initialConversations}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
        intentFilter={intentFilter}
        onIntentFilterChange={setIntentFilter}
        isLoading={conversationsLoading}
      />
    </main>
  );
}
