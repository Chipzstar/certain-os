"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiArrowLeftLine,
  RiBuilding2Line,
  RiMailLine,
  RiPhoneLine,
  RiCalendarLine,
  RiUserLine,
  RiGlobalLine,
  RiMapPinLine,
} from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { CustomCard } from "~/components/CustomCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { api } from "~/trpc/react";
import { AccountTouchpointsTimeline } from "./account-touchpoints-timeline";
import { AccountProspectsList } from "./account-prospects-list";

interface AccountDetailViewProps {
  accountId: string;
}

export function AccountDetailView({ accountId }: AccountDetailViewProps) {
  const router = useRouter();
  const [touchpointType, setTouchpointType] = useState<"email" | "call" | "meeting" | "all">("all");

  // Fetch account details
  const { data: accountData, isLoading } = api.accounts.getById.useQuery({ id: accountId });

  // Fetch touchpoints
  const { data: touchpointsData, isLoading: touchpointsLoading } = api.accounts.getTouchpoints.useQuery({
    accountId,
    type: touchpointType,
    limit: 50,
  });

  const { account, team, prospects, touchpointCounts } = useMemo(() => ({
    account: accountData?.account,
    team: accountData?.team,
    prospects: accountData?.prospects ?? [],
    touchpointCounts: accountData?.touchpointCounts,
  }), [accountData]);

  const touchpoints = useMemo(
    () => touchpointsData?.touchpoints ?? [],
    [touchpointsData]
  );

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

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <RiBuilding2Line className="mx-auto mb-3 h-12 w-12 animate-pulse text-gray-400" />
          <p className="text-sm text-gray-500">Loading account details...</p>
        </div>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <RiBuilding2Line className="mx-auto mb-3 h-12 w-12 text-gray-400" />
          <p className="text-sm text-gray-500">Account not found</p>
          <Button onClick={() => router.push("/accounts")} className="mt-4">
            Back to Accounts
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-8 py-6">
        <div className="mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/accounts")}
            className="mb-2"
          >
            <RiArrowLeftLine className="mr-2 h-4 w-4" />
            Back to Accounts
          </Button>
        </div>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{account.name}</h1>
              <Badge variant={account.status === "active" ? "success" : "default"}>
                {account.status}
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
              {account.domain && (
                <div className="flex items-center gap-1">
                  <RiGlobalLine className="h-4 w-4" />
                  <span>{account.domain}</span>
                </div>
              )}
              {account.industry && (
                <div className="flex items-center gap-1">
                  <RiBuilding2Line className="h-4 w-4" />
                  <span>{account.industry}</span>
                </div>
              )}
              {account.location && (
                <div className="flex items-center gap-1">
                  <RiMapPinLine className="h-4 w-4" />
                  <span>{account.location}</span>
                </div>
              )}
              {team && (
                <div className="flex items-center gap-1">
                  <RiUserLine className="h-4 w-4" />
                  <span>Team: {team.name}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Engagement Score
              </p>
              <div className="mt-1 flex items-center gap-2">
                <Badge className={getEngagementColor(account.engagementScore)}>
                  {account.engagementScore?.toFixed(0) ?? "N/A"}
                </Badge>
                {account.engagementTrend && (
                  <span className={`text-2xl ${getTrendColor(account.engagementTrend)}`}>
                    {getTrendIcon(account.engagementTrend)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-gray-50 p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <CustomCard>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-indigo-100 p-3">
                  <RiUserLine className="h-6 w-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Prospects</p>
                  <p className="text-2xl font-bold text-gray-900">{prospects.length}</p>
                </div>
              </div>
            </CustomCard>
            <CustomCard>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-3">
                  <RiMailLine className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Emails</p>
                  <p className="text-2xl font-bold text-gray-900">{touchpointCounts?.emails ?? 0}</p>
                </div>
              </div>
            </CustomCard>
            <CustomCard>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-100 p-3">
                  <RiPhoneLine className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Calls</p>
                  <p className="text-2xl font-bold text-gray-900">{touchpointCounts?.calls ?? 0}</p>
                </div>
              </div>
            </CustomCard>
            <CustomCard>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-100 p-3">
                  <RiCalendarLine className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Meetings</p>
                  <p className="text-2xl font-bold text-gray-900">{touchpointCounts?.meetings ?? 0}</p>
                </div>
              </div>
            </CustomCard>
          </div>

          {/* Account Metadata */}
          {(account.website ?? account.employeeCount ?? account.annualRevenue) && (
            <CustomCard>
              <h3 className="mb-4 text-lg font-semibold text-gray-900">Account Details</h3>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {account.website && (
                  <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                      Website
                    </p>
                    <a
                      href={account.website.startsWith("http") ? account.website : `https://${account.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {account.website}
                    </a>
                  </div>
                )}
                {account.employeeCount && (
                  <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                      Employees
                    </p>
                    <p className="text-sm text-gray-900">{account.employeeCount.toLocaleString()}</p>
                  </div>
                )}
                {account.annualRevenue && (
                  <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                      Annual Revenue
                    </p>
                    <p className="text-sm text-gray-900">
                      ${(account.annualRevenue / 1000000).toFixed(1)}M
                    </p>
                  </div>
                )}
              </div>
            </CustomCard>
          )}

          {/* Tabs for Prospects and Activity */}
          <CustomCard>
            <Tabs defaultValue="activity" className="w-full">
              <TabsList className="mb-6 w-full justify-start bg-transparent p-0">
                <TabsTrigger value="activity">Activity Timeline</TabsTrigger>
                <TabsTrigger value="prospects">Prospects ({prospects.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="activity" className="mt-0">
                <div className="mb-4 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={touchpointType === "all" ? "default" : "outline"}
                    onClick={() => setTouchpointType("all")}
                  >
                    All
                  </Button>
                  <Button
                    size="sm"
                    variant={touchpointType === "email" ? "default" : "outline"}
                    onClick={() => setTouchpointType("email")}
                  >
                    <RiMailLine className="mr-1 h-4 w-4" />
                    Emails
                  </Button>
                  <Button
                    size="sm"
                    variant={touchpointType === "call" ? "default" : "outline"}
                    onClick={() => setTouchpointType("call")}
                  >
                    <RiPhoneLine className="mr-1 h-4 w-4" />
                    Calls
                  </Button>
                  <Button
                    size="sm"
                    variant={touchpointType === "meeting" ? "default" : "outline"}
                    onClick={() => setTouchpointType("meeting")}
                  >
                    <RiCalendarLine className="mr-1 h-4 w-4" />
                    Meetings
                  </Button>
                </div>
                <AccountTouchpointsTimeline
                  touchpoints={touchpoints}
                  isLoading={touchpointsLoading}
                />
              </TabsContent>
              <TabsContent value="prospects" className="mt-0">
                <AccountProspectsList prospects={prospects} />
              </TabsContent>
            </Tabs>
          </CustomCard>
        </div>
      </div>
    </div>
  );
}

