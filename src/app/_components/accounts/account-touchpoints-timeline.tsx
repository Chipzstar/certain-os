"use client";

import {
  RiMailLine,
  RiPhoneLine,
  RiCalendarLine,
  RiUserLine,
} from "@remixicon/react";
import { Badge } from "~/components/ui/badge";

interface Touchpoint {
  id: string;
  type: "email" | "call" | "meeting";
  timestamp: Date;
  title: string;
  description: string | null;
  bdr: { id: string; name: string | null; email: string | null };
  prospect: {
    id: string | null;
    name: string | null;
    email: string | null;
  };
  metadata: Record<string, unknown>;
}

interface AccountTouchpointsTimelineProps {
  touchpoints: Touchpoint[];
  isLoading?: boolean;
}

function getTouchpointIcon(type: string) {
  switch (type) {
    case "email":
      return <RiMailLine className="h-5 w-5 text-blue-600" />;
    case "call":
      return <RiPhoneLine className="h-5 w-5 text-green-600" />;
    case "meeting":
      return <RiCalendarLine className="h-5 w-5 text-purple-600" />;
    default:
      return <RiUserLine className="h-5 w-5 text-gray-600" />;
  }
}

function getTouchpointColor(type: string): string {
  switch (type) {
    case "email":
      return "border-blue-200 bg-blue-50";
    case "call":
      return "border-green-200 bg-green-50";
    case "meeting":
      return "border-purple-200 bg-purple-50";
    default:
      return "border-gray-200 bg-gray-50";
  }
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function AccountTouchpointsTimeline({
  touchpoints,
  isLoading = false,
}: AccountTouchpointsTimelineProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RiCalendarLine className="mx-auto mb-3 h-12 w-12 animate-pulse text-gray-400" />
          <p className="text-sm text-gray-500">Loading touchpoints...</p>
        </div>
      </div>
    );
  }

  if (touchpoints.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
        <div className="text-center">
          <RiCalendarLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
          <p className="text-sm text-gray-500">No touchpoints found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {touchpoints.map((touchpoint, index) => (
        <div
          key={touchpoint.id}
          className={`relative rounded-lg border p-4 ${getTouchpointColor(touchpoint.type)}`}
        >
          {/* Timeline connector */}
          {index < touchpoints.length - 1 && (
            <div className="absolute left-8 top-full h-4 w-0.5 bg-gray-300" />
          )}

          <div className="flex gap-4">
            {/* Icon */}
            <div className="flex-shrink-0">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                {getTouchpointIcon(touchpoint.type)}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{touchpoint.title}</h4>
                    <Badge variant="outline" className="capitalize">
                      {touchpoint.type}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    {formatDateTime(touchpoint.timestamp)}
                  </p>
                </div>
              </div>

              {/* Description */}
              {touchpoint.description && (
                <p className="mb-3 text-sm text-gray-700">{touchpoint.description}</p>
              )}

              {/* Participants */}
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <div className="flex items-center gap-1">
                  <RiUserLine className="h-3 w-3" />
                  <span>BDR: {touchpoint.bdr.name ?? "Unknown"}</span>
                </div>
                {touchpoint.prospect.name && (
                  <div className="flex items-center gap-1">
                    <RiUserLine className="h-3 w-3" />
                    <span>Contact: {touchpoint.prospect.name}</span>
                  </div>
                )}
              </div>

              {/* Metadata */}
              {Object.keys(touchpoint.metadata).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {touchpoint.metadata.emailCount && (
                    <Badge variant="secondary" className="text-xs">
                      {touchpoint.metadata.emailCount} messages
                    </Badge>
                  )}
                  {touchpoint.metadata.duration && (
                    <Badge variant="secondary" className="text-xs">
                      {Math.floor(Number(touchpoint.metadata.duration) / 60)} min
                    </Badge>
                  )}
                  {touchpoint.metadata.sentiment && (
                    <Badge
                      variant={
                        touchpoint.metadata.sentiment === "positive"
                          ? "success"
                          : touchpoint.metadata.sentiment === "negative"
                            ? "error"
                            : "warning"
                      }
                      className="text-xs capitalize"
                    >
                      {String(touchpoint.metadata.sentiment)}
                    </Badge>
                  )}
                  {touchpoint.metadata.status && (
                    <Badge variant="outline" className="text-xs capitalize">
                      {String(touchpoint.metadata.status)}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

