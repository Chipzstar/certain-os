"use client";

import { RiDownloadLine, RiMagicLine, RiEyeLine } from "@remixicon/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { api, type RouterOutputs } from "~/trpc/react";
import { labelize } from "~/lib/utils";
import { CallDetailDrawer } from "./call-detail-drawer";

type Call = RouterOutputs["calls"]["getCalls"][number];

interface CallsTableProps {
  calls: Call[];
  bdrFilter?: string;
  onBdrFilterChange: (bdrId: string | undefined) => void;
  timeFilter: "last7" | "last30" | "last90" | "quarter";
  onTimeFilterChange: (
    filter: "last7" | "last30" | "last90" | "quarter",
  ) => void;
  isLoading?: boolean;
}

// Helper function to get sentiment color
function getSentimentColor(sentiment: string | null) {
  switch (sentiment) {
    case "positive":
      return "bg-green-50 text-green-700 border-green-100";
    case "negative":
      return "bg-red-50 text-red-700 border-red-100";
    case "neutral":
    default:
      return "bg-gray-50 text-gray-700 border-gray-100";
  }
}

// Helper function to get outcome color
function getOutcomeColor(outcome: string | null) {
  switch (outcome) {
    case "meeting-scheduled":
      return "bg-green-50 text-green-700 border-green-100";
    case "qualified":
      return "bg-blue-50 text-blue-700 border-blue-100";
    case "follow-up-needed":
      return "bg-yellow-50 text-yellow-700 border-yellow-100";
    case "not-interested":
      return "bg-red-50 text-red-700 border-red-100";
    case "objection":
      return "bg-violet-50 text-violet-700 border-violet-100";
    default:
      return "bg-gray-50 text-gray-700 border-gray-100";
  }
}

// Helper function to format duration
function formatDuration(seconds: number | null): string {
  if (!seconds) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

// Helper function to get time since call
function getTimeSinceCall(startTime: Date): string {
  const now = new Date();
  const diffInMs = now.getTime() - startTime.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

  if (diffInDays > 0) {
    return `${diffInDays}d ago`;
  } else if (diffInHours > 0) {
    return `${diffInHours}h ago`;
  } else if (diffInMinutes > 0) {
    return `${diffInMinutes}m ago`;
  } else {
    return "Just now";
  }
}

// Helper function to get intent from call data
function getCallIntent(call: Call): string {
  // This is a simplified mapping - in a real app, this would be AI-determined
  if (call.callOutcome === "meeting-scheduled") return "interested";
  if (call.callOutcome === "not-interested") return "not-interested";
  if (call.callOutcome === "follow-up-needed") return "reschedule";
  if (call.callOutcome === "qualified") return "interested";
  return "no-contact";
}

export function CallsTable({
  calls,
  bdrFilter,
  onBdrFilterChange,
  timeFilter,
  onTimeFilterChange,
  isLoading = false,
}: CallsTableProps) {
  const router = useRouter();
  // Fetch team members for the filter dropdown
  const { data: teamMembers = [] } = api.teams.getTeamMembers.useQuery();

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(calls.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedCalls = calls.slice(startIndex, endIndex);

  // Handle BDR filter change
  function handleBdrFilterChange(value: string) {
    setCurrentPage(1); // Reset to first page when filter changes
    if (value === "all") {
      onBdrFilterChange(undefined);
    } else {
      onBdrFilterChange(value);
    }
  }

  // Handle time filter change
  function handleTimeFilterChange(value: string) {
    setCurrentPage(1); // Reset to first page when filter changes
    onTimeFilterChange(value as "last7" | "last30" | "last90" | "quarter");
  }

  // Handle view call details
  function handleViewCall(callId: string) {
    setSelectedCallId(callId);
    setDrawerOpen(true);
  }

  return (
    <>
      <CallDetailDrawer
        callId={selectedCallId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <section className="mb-8">
      <div className="rounded-lg border border-gray-200 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Cold Calls
          </h2>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="default"
              onClick={() => router.push("/calls/insights")}
            >
              <RiMagicLine className="mr-2 h-4 w-4" />
              View Insights
            </Button>
            <Select
              value={bdrFilter ?? "all"}
              onValueChange={handleBdrFilterChange}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All BDRs" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All BDRs</SelectItem>
                {teamMembers.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timeFilter} onValueChange={handleTimeFilterChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Last 30 Days" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="last7">Last 7 Days</SelectItem>
                <SelectItem value="last30">Last 30 Days</SelectItem>
                <SelectItem value="last90">Last 90 Days</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="default">
              <span>Export</span>
              <RiDownloadLine className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200 bg-gray-50">
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Prospect
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  BDR
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Last Activity
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Duration
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Intent
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Sentiment
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Outcome
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                      <p className="text-sm text-gray-500">
                        Loading calls data...
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paginatedCalls.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-sm text-gray-500">
                        No calls found
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                  paginatedCalls.map((call) => {
                    const intent = getCallIntent(call);
                    return (
                      <TableRow
                        key={call.id}
                        className="cursor-pointer border-b border-gray-200 hover:bg-gray-50"
                        onClick={() => handleViewCall(call.id)}
                      >
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="font-medium text-gray-900">
                            {call.contactName ?? "Unknown"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {call.accountName ?? call.contactEmail ?? "No company"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={call.bdr?.image ?? `https://ui-avatars.com/api/?name=${call.bdr?.name ?? "BDR"}`}
                              alt={call.bdr?.name ?? "BDR"}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="font-medium text-gray-900">
                            {call.bdr?.name ?? "Unknown BDR"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-700">
                        {getTimeSinceCall(call.startTime)}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-700">
                        {formatDuration(call.duration)}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge
                          variant="outline"
                          className={`border ${
                            intent === "interested"
                              ? "bg-green-50 text-green-700 border-green-100"
                              : intent === "not-interested"
                                ? "bg-red-50 text-red-700 border-red-100"
                                : intent === "reschedule"
                                  ? "bg-yellow-50 text-yellow-700 border-yellow-100"
                                  : "bg-gray-50 text-gray-700 border-gray-100"
                          }`}
                        >
                          {labelize(intent)}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge
                          variant="outline"
                          className={`border ${getSentimentColor(call.sentiment)}`}
                        >
                          {labelize(call.sentiment ?? "unknown")}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge
                          variant="outline"
                          className={`border ${getOutcomeColor(call.callOutcome)}`}
                        >
                          {labelize(call.callOutcome ?? "unknown")}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewCall(call.id);
                          }}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <RiEyeLine className="mr-1 h-4 w-4" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center p-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) {
                        setCurrentPage(currentPage - 1);
                      }
                    }}
                    className={
                      currentPage <= 1 ? "pointer-events-none opacity-50" : ""
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => {
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(page);
                            }}
                            isActive={currentPage === page}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  },
                )}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) {
                        setCurrentPage(currentPage + 1);
                      }
                    }}
                    className={
                      currentPage >= totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </section>
    </>
  );
}
