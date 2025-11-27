"use client";

import { RiUserLine, RiMailLine, RiPhoneLine } from "@remixicon/react";
import { Badge } from "~/components/ui/badge";

interface Prospect {
  id: string;
  email: string | null;
  name: string | null;
  title: string | null;
  engagementScore: number | null;
  responseRate: number | null;
  showUpRate: number | null;
  totalTouchpoints: number;
  lastTouchedAt: Date | null;
}

interface AccountProspectsListProps {
  prospects: Prospect[];
}

function getEngagementColor(score: number | null): string {
  if (score === null || score === undefined) return "bg-gray-100 text-gray-700";
  if (score >= 70) return "bg-green-100 text-green-700";
  if (score >= 40) return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-700";
}

export function AccountProspectsList({ prospects }: AccountProspectsListProps) {
  if (prospects.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
        <div className="text-center">
          <RiUserLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
          <p className="text-sm text-gray-500">No prospects found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {prospects.map((prospect) => (
        <div
          key={prospect.id}
          className="rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50"
        >
          <div className="flex items-start justify-between">
            {/* Prospect Info */}
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2">
                <h4 className="font-semibold text-gray-900">
                  {prospect.name ?? prospect.email ?? "Unknown"}
                </h4>
              </div>
              {prospect.title && (
                <p className="mb-2 text-sm text-gray-600">{prospect.title}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-gray-500">
                {prospect.email && (
                  <div className="flex items-center gap-1">
                    <RiMailLine className="h-3 w-3" />
                    <span>{prospect.email}</span>
                  </div>
                )}
                {prospect.totalTouchpoints > 0 && (
                  <div className="flex items-center gap-1">
                    <RiPhoneLine className="h-3 w-3" />
                    <span>{prospect.totalTouchpoints} touchpoints</span>
                  </div>
                )}
              </div>
            </div>

            {/* Metrics */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                  Engagement
                </p>
                <Badge className={getEngagementColor(prospect.engagementScore)}>
                  {prospect.engagementScore?.toFixed(0) ?? "N/A"}
                </Badge>
              </div>
              {prospect.responseRate !== null && (
                <div className="text-right">
                  <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Response Rate
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {prospect.responseRate.toFixed(0)}%
                  </p>
                </div>
              )}
              {prospect.showUpRate !== null && (
                <div className="text-right">
                  <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Show-up Rate
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {prospect.showUpRate.toFixed(0)}%
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
