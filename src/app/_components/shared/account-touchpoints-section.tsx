"use client";

import { useState } from "react";
import {
  RiMailLine,
  RiPhoneLine,
  RiCalendarLine,
  RiUserLine,
  RiBuilding2Line,
} from "@remixicon/react";
import Link from "next/link";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";

interface AccountTouchpointsSectionProps {
  accountId: string;
  accountName: string;
  currentTouchpointId?: string; // To exclude current touchpoint from list
  preloadedData?: { touchpoints: Array<{ id: string; type: string; title: string; timestamp: Date; bdr: { name: string | null }; prospect: { name: string | null } }> }; // Pre-fetched touchpoints data
}

function getTouchpointIcon(type: string) {
  switch (type) {
    case "email":
      return <RiMailLine className="h-4 w-4 text-blue-600" />;
    case "call":
      return <RiPhoneLine className="h-4 w-4 text-green-600" />;
    case "meeting":
      return <RiCalendarLine className="h-4 w-4 text-purple-600" />;
    default:
      return <RiUserLine className="h-4 w-4 text-gray-600" />;
  }
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function AccountTouchpointsSection({
  accountId,
  accountName,
  currentTouchpointId,
  preloadedData,
}: AccountTouchpointsSectionProps) {
  const [showAll, setShowAll] = useState(false);

  // Fetch touchpoints if we have an account ID and no preloaded data
  const { data, isLoading } = api.accounts.getTouchpoints.useQuery(
    { accountId: accountId ?? "", type: "all", limit: 10 },
    { enabled: !!accountId && !preloadedData },
  );

  // Use preloaded data if available, otherwise use fetched data
  const touchpointsData = preloadedData ?? data;

  const touchpoints = touchpointsData?.touchpoints?.filter(
    (t) => t.id !== currentTouchpointId,
  ) ?? [];
  const displayedTouchpoints = showAll ? touchpoints : touchpoints.slice(0, 3);

  if (!accountId) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm text-gray-500">
          No account linked to this touchpoint
        </p>
      </div>
    );
  }

  if (isLoading && !preloadedData) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiBuilding2Line className="h-4 w-4 animate-pulse" />
          <span>Loading account touchpoints...</span>
        </div>
      </div>
    );
  }

  if (touchpoints.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="text-center">
          <RiBuilding2Line className="mx-auto mb-2 h-8 w-8 text-gray-400" />
          <p className="text-sm text-gray-500">
            No other touchpoints for this account yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Account Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RiBuilding2Line className="h-5 w-5 text-gray-600" />
          <span className="font-medium text-gray-900">
            {accountName ?? "Account"}
          </span>
          <Badge variant="outline" className="text-xs">
            {touchpoints.length} touchpoints
          </Badge>
        </div>
        <Link href={`/accounts/${accountId}`}>
          <Button variant="outline" size="sm">
            View Account
          </Button>
        </Link>
      </div>

      {/* Touchpoints List */}
      <div className="space-y-2">
        {displayedTouchpoints.map((touchpoint) => (
          <div
            key={touchpoint.id}
            className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:bg-gray-50"
          >
            <div className="mt-0.5 flex-shrink-0">
              {getTouchpointIcon(touchpoint.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs capitalize">
                  {touchpoint.type}
                </Badge>
                <span className="text-xs text-gray-500">
                  {formatDateTime(touchpoint.timestamp)}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-gray-900 truncate">
                {touchpoint.title}
              </p>
              <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                <span>BDR: {touchpoint.bdr.name ?? "Unknown"}</span>
                {touchpoint.prospect.name && (
                  <>
                    <span>•</span>
                    <span>Contact: {touchpoint.prospect.name}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Show More Button */}
      {touchpoints.length > 3 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAll(!showAll)}
          className="w-full"
        >
          {showAll
            ? "Show Less"
            : `Show ${touchpoints.length - 3} More Touchpoints`}
        </Button>
      )}
    </div>
  );
}






