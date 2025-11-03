"use client";

import { RiBuilding2Line, RiLineChartLine, RiFlashlightLine, RiArrowDownLine } from "@remixicon/react";
import { KPICard } from "~/components/kpi-card";

interface AccountItem {
  account: {
    id: string;
    name: string;
    domain: string | null;
    engagementScore: number | null;
    engagementTrend: string | null;
    totalTouchpoints: number;
    lastTouchedAt: Date | null;
  };
  prospectCount: number;
}

interface AccountsKPISectionProps {
  accounts: AccountItem[];
}

export function AccountsKPISection({ accounts }: AccountsKPISectionProps) {
  // Calculate KPIs
  const totalAccounts = accounts.length;
  const highEngagement = accounts.filter(a => (a.account.engagementScore ?? 0) >= 70).length;
  const increasingTrend = accounts.filter(a => a.account.engagementTrend === "increasing").length;
  const decreasingTrend = accounts.filter(a => a.account.engagementTrend === "decreasing").length;

  const avgEngagement = accounts.length > 0
    ? accounts.reduce((sum, a) => sum + (a.account.engagementScore ?? 0), 0) / accounts.length
    : 0;

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 pl-4 mb-4">
      <KPICard
        title="Total Accounts"
        value={totalAccounts.toString()}
        icon={<RiBuilding2Line className="h-6 w-6" />}
        trend={null}
        variant="default"
      />
      <KPICard
        title="High Engagement"
        value={highEngagement.toString()}
        subtitle={`${totalAccounts > 0 ? ((highEngagement / totalAccounts) * 100).toFixed(0) : 0}% of accounts`}
        icon={<RiFlashlightLine className="h-6 w-6" />}
        trend={null}
        variant="success"
      />
      <KPICard
        title="Avg Engagement Score"
        value={avgEngagement.toFixed(0)}
        icon={<RiLineChartLine className="h-6 w-6" />}
        trend={null}
        variant={avgEngagement >= 70 ? "success" : avgEngagement >= 40 ? "warning" : "error"}
      />
      <KPICard
        title="Declining Engagement"
        value={decreasingTrend.toString()}
        subtitle={`${increasingTrend} improving`}
        icon={<RiArrowDownLine className="h-6 w-6" />}
        trend={null}
        variant={decreasingTrend > 5 ? "error" : "warning"}
      />
    </div>
  );
}

