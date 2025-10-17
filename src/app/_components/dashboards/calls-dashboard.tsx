"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { GenerateReportDialog } from "~/components/generate-report-dialog";
import { Button } from "~/components/ui/button";
import { api, type RouterOutputs } from "~/trpc/react";
import { CallsKPISection, CallsTable } from "../calls";

type Call = RouterOutputs["calls"]["getCalls"][number];
type CallStats = RouterOutputs["calls"]["getCallStats"];
type CallInsights = RouterOutputs["calls"]["getCallInsights"]["insights"];

interface CallsDashboardProps {
  calls: Call[];
  callStats: CallStats;
  callInsights: CallInsights;
}

export function CallsDashboard({
  calls: initialCalls,
  callStats: initialCallStats,
}: CallsDashboardProps) {
  const [bdrFilter, setBdrFilter] = useState<string | undefined>(undefined);
  const [timeFilter, setTimeFilter] = useState<
    "last7" | "last30" | "last90" | "quarter"
  >("last30");

  // Calculate date range based on time filter
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();

    switch (timeFilter) {
      case "last7":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "last30":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "last90":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "quarter":
        // Calculate start of current quarter
        const currentMonth = endDate.getMonth();
        const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
        startDate.setMonth(quarterStartMonth);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
    }

    return { startDate, endDate };
  }, [timeFilter]);

  // Fetch calls data with filters
  const { data: callsData, isLoading: callsLoading } =
    api.calls.getCalls.useQuery(
      {
        bdrId: bdrFilter,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        limit: 50,
        offset: 0,
      },
      {
        initialData: initialCalls,
      },
    );

  // Fetch call statistics with filters
  const { data: callStats } = api.calls.getCallStats.useQuery(
    {
      bdrId: bdrFilter,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
    },
    {
      initialData: initialCallStats,
    },
  );

  useEffect(() => {
    console.log("Filter values changed:", { bdrFilter, timeFilter });
  }, [bdrFilter, timeFilter]);

  return (
    <main className="relative min-h-screen w-full p-8">
      <CallsKPISection callStats={callStats} />

      <div className="mb-8 flex items-center justify-end gap-3">
        <Link href="/calls/reports">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            View Reports
          </Button>
        </Link>
        <GenerateReportDialog context="home" />
      </div>

      <CallsTable
        key={`${bdrFilter}-${timeFilter}`}
        calls={callsData ?? initialCalls}
        bdrFilter={bdrFilter}
        onBdrFilterChange={setBdrFilter}
        timeFilter={timeFilter}
        onTimeFilterChange={setTimeFilter}
        isLoading={callsLoading}
      />
    </main>
  );
}
