"use client";

import { useState, useMemo } from "react";
import { RiBuilding2Line, RiSearchLine, RiFilterLine, RiDownloadLine, RiRefreshLine } from "@remixicon/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, MoreVertical } from "lucide-react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Badge } from "~/components/ui/badge";
import type { RouterOutputs } from "~/trpc/react";
import { AccountsKPISection } from "./accounts-kpi-section";

interface AccountsDashboardProps {
  initialData: RouterOutputs["accounts"]["list"];
}

export function AccountsDashboard({ initialData }: AccountsDashboardProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [engagementFilter, setEngagementFilter] = useState<string>("all");
  const [trendFilter, setTrendFilter] = useState<string | undefined>(undefined);

  // Client-side filtering of initial data
  const { accounts, total } = useMemo(() => {
    let filtered = initialData?.accounts ?? [];

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.account.name.toLowerCase().includes(searchLower) ||
          item.account.domain?.toLowerCase().includes(searchLower),
      );
    }

    // Apply engagement filter
    if (engagementFilter === "high") {
      filtered = filtered.filter((item) => (item.account.engagementScore ?? 0) >= 70);
    } else if (engagementFilter === "medium") {
      filtered = filtered.filter(
        (item) =>
          (item.account.engagementScore ?? 0) >= 40 &&
          (item.account.engagementScore ?? 0) < 70,
      );
    } else if (engagementFilter === "low") {
      filtered = filtered.filter((item) => (item.account.engagementScore ?? 0) < 40);
    }

    // Apply trend filter
    if (trendFilter && trendFilter !== "all") {
      filtered = filtered.filter((item) => item.account.engagementTrend === trendFilter);
    }

    return {
      accounts: filtered,
      total: filtered.length,
    };
  }, [initialData, search, engagementFilter, trendFilter]);

  function handleAccountClick(accountId: string) {
    router.push(`/accounts/${accountId}`);
  }

  function getEngagementColor(score: number | null): string {
    if (!score) return "bg-gray-100 text-gray-700";
    if (score >= 70) return "bg-green-100 text-green-700";
    if (score >= 40) return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  }

  function getTrendIcon(trend: string | null): string {
    if (trend === "increasing") return "↗";
    if (trend === "decreasing") return "↘";
    return "→";
  }

  function getTrendColor(trend: string | null): string {
    if (trend === "increasing") return "text-green-600";
    if (trend === "decreasing") return "text-red-600";
    return "text-gray-600";
  }

  return (
    <main className="relative min-h-screen w-full py-8 pr-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between pl-4">
        <h2 className="text-lg font-semibold text-gray-900">Your Accounts</h2>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open actions menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <RiRefreshLine className="mr-2 h-4 w-4" />
                Sync Accounts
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

      {/* KPIs */}
      <AccountsKPISection accounts={accounts} />

      {/* Filters and Accounts List */}
      <div className="space-y-4 pl-4">
        {/* Filters */}
        <CustomCard>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <RiSearchLine className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search accounts by name or domain..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <RiFilterLine className="h-5 w-5 text-gray-400" />
              <Select value={engagementFilter} onValueChange={setEngagementFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Engagement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Engagement</SelectItem>
                  <SelectItem value="high">High (70+)</SelectItem>
                  <SelectItem value="medium">Medium (40-70)</SelectItem>
                  <SelectItem value="low">Low (&lt;40)</SelectItem>
                </SelectContent>
              </Select>
              <Select value={trendFilter ?? "all"} onValueChange={(v) => setTrendFilter(v === "all" ? undefined : v)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Trend" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Trends</SelectItem>
                  <SelectItem value="increasing">Increasing</SelectItem>
                  <SelectItem value="steady">Steady</SelectItem>
                  <SelectItem value="decreasing">Decreasing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CustomCard>

        {/* Accounts List */}
        <CustomCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              All Accounts
              <span className="ml-2 text-sm font-normal text-gray-500">({total})</span>
            </h3>
          </div>

          {accounts.length === 0 ? (
            <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
              <div className="text-center">
                <RiBuilding2Line className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                <p className="text-sm text-gray-500">No accounts found</p>
                <p className="mt-1 text-xs text-gray-400">
                  Try adjusting your filters
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {accounts.map((item) => {
                const imageUrl = item.account.imageUrl;
                const domain = item.account.domain;
                const faviconUrl = imageUrl ?? (domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined);
                console.log(faviconUrl);
                return (
                  <Button
                    key={item.account.id}
                    variant="ghost"
                    className="h-auto w-full justify-start p-4 hover:bg-gray-50"
                    onClick={() => handleAccountClick(item.account.id)}
                  >
                    <div className="flex w-full items-center gap-4">
                      {/* Account Info */}
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          {faviconUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={faviconUrl}
                              alt={item.account.name}
                              className="h-5 w-5 shrink-0 rounded"
                              onError={(e) => {
                                // Hide image on error
                                e.currentTarget.style.display = "none";
                              } } />
                          )}
                          <span className="font-semibold text-gray-900">
                            {item.account.name}
                          </span>
                          {item.account.domain && (
                            <span className="text-sm text-gray-500">
                              ({item.account.domain})
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                          {item.account.industry && (
                            <span>{item.account.industry}</span>
                          )}
                          {item.prospectCount > 0 && (
                            <span>• {item.prospectCount} prospects</span>
                          )}
                          {item.account.totalTouchpoints > 0 && (
                            <span>• {item.account.totalTouchpoints} touchpoints</span>
                          )}
                        </div>
                      </div>

                      {/* Engagement Score */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Engagement
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <Badge
                              className={getEngagementColor(item.account.engagementScore)}
                            >
                              {item.account.engagementScore?.toFixed(0) ?? "N/A"}
                            </Badge>
                            {item.account.engagementTrend && (
                              <span
                                className={`text-lg ${getTrendColor(item.account.engagementTrend)}`}
                              >
                                {getTrendIcon(item.account.engagementTrend)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Last Touched */}
                        {item.account.lastTouchedAt && (
                          <div className="text-right">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                              Last Touch
                            </p>
                            <p className="mt-1 text-sm text-gray-700">
                              {new Date(item.account.lastTouchedAt).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Button>
                );
              })}
            </div>
          )}
        </CustomCard>
      </div>
    </main>
  );
}

