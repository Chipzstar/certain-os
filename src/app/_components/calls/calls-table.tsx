"use client";

import { RiDownloadLine, RiMagicLine } from "@remixicon/react";
import { useMemo, useState } from "react";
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
import {
  AIWorkflowDialog,
  type WorkflowContext,
} from "../modals/ai-workflow-dialog";

type Call = RouterOutputs["calls"]["getCalls"][number];

interface RepPerformance {
  id: string;
  name: string;
  avatar: string;
  coldCalls: number;
  connected: number;
  conversionPercent: number;
  meetings: number;
  discoveryQuality: number;
  followUpScore: number;
  aiNotes: string;
}

interface RepPerformanceTableProps {
  calls: Call[];
  bdrFilter?: string;
  onBdrFilterChange: (bdrId: string | undefined) => void;
  timeFilter: "last7" | "last30" | "last90" | "quarter";
  onTimeFilterChange: (
    filter: "last7" | "last30" | "last90" | "quarter",
  ) => void;
  isLoading?: boolean;
}

function getQualityColor(quality: number) {
  if (quality >= 80) return "bg-green-50 text-green-700 border-green-100";
  if (quality >= 70) return "bg-yellow-50 text-yellow-700 border-yellow-100";
  return "bg-red-50 text-red-700 border-red-100";
}

// Helper function to aggregate calls by BDR
function aggregateCallsByBdr(calls: Call[]): RepPerformance[] {
  const bdrMap = new Map<
    string,
    {
      calls: Call[];
      connected: number;
      meetings: number;
      coldCalls: number;
      followUps: number;
    }
  >();

  // Aggregate call data by BDR
  calls.forEach((call) => {
    if (!bdrMap.has(call.bdrId)) {
      bdrMap.set(call.bdrId, {
        calls: [],
        connected: 0,
        meetings: 0,
        coldCalls: 0,
        followUps: 0,
      });
    }

    const bdrData = bdrMap.get(call.bdrId)!;
    bdrData.calls.push(call);

    if (call.disposition === "connected") {
      bdrData.connected++;
    }

    if (call.callOutcome === "meeting-scheduled") {
      bdrData.meetings++;
    }

    if (call.callPurpose === "cold-call") {
      bdrData.coldCalls++;
    }

    if (call.callPurpose === "follow-up") {
      bdrData.followUps++;
    }
  });

  // Convert to RepPerformance array
  const repPerformances: RepPerformance[] = [];

  bdrMap.forEach((data, bdrId) => {
    const totalCalls = data.calls.length;
    const conversionPercent =
      data.connected > 0
        ? Math.round((data.meetings / data.connected) * 100)
        : 0;

    // Calculate quality score based on various factors
    // This is a simplified version - in reality would use AI analysis
    const positiveSentiment = data.calls.filter(
      (c) => c.sentiment === "positive",
    ).length;
    const qualifiedOutcomes = data.calls.filter(
      (c) => c.callOutcome === "qualified",
    ).length;
    const discoveryQuality =
      totalCalls > 0
        ? Math.round(
            ((positiveSentiment + qualifiedOutcomes) / (totalCalls * 2)) * 100,
          )
        : 0;

    // Calculate follow-up score
    const followUpSuccess = data.calls.filter(
      (c) =>
        c.callPurpose === "follow-up" && c.callOutcome === "meeting-scheduled",
    ).length;
    const followUpScore =
      data.followUps > 0
        ? Math.round((followUpSuccess / data.followUps) * 100)
        : 0;

    // Generate AI notes based on performance
    let aiNotes = "Consistent performer";
    if (discoveryQuality < 60) {
      aiNotes = "Low question count";
    } else if (followUpScore < 70 && data.followUps > 0) {
      aiNotes = "Missing follow-ups";
    }

    // Get BDR details from the first call (all calls for this BDR should have the same BDR details)
    let bdrName = `Rep ${bdrId.slice(0, 8)}`;
    let bdrImage = "https://ui-avatars.com/api/?name=" + bdrName;
    const firstCall = data.calls[0];
    if (firstCall) {
      bdrName = firstCall.bdr?.name ?? `Rep ${bdrId.slice(0, 8)}`;
      bdrImage =
        firstCall.bdr?.image ?? "https://ui-avatars.com/api/?name=" + bdrName;
    }

    repPerformances.push({
      id: bdrId,
      name: bdrName,
      avatar: bdrImage,
      coldCalls: data.coldCalls,
      connected: data.connected,
      conversionPercent,
      meetings: data.meetings,
      discoveryQuality,
      followUpScore,
      aiNotes,
    });
  });

  return repPerformances;
}

export function RepPerformanceTable({
  calls,
  bdrFilter,
  onBdrFilterChange,
  timeFilter,
  onTimeFilterChange,
  isLoading = false,
}: RepPerformanceTableProps) {
  const router = useRouter();
  // Fetch team members for the filter dropdown
  const { data: teamMembers = [] } = api.teams.getTeamMembers.useQuery();

  // Aggregate calls by BDR
  const allRepPerformanceData = useMemo(
    () => aggregateCallsByBdr(calls),
    [calls],
  );
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedRep, setSelectedRep] = useState<RepPerformance | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(allRepPerformanceData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const repPerformanceData = allRepPerformanceData.slice(startIndex, endIndex);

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

  function handleExecuteAI(rep: RepPerformance) {
    setSelectedRep(rep);
    setWorkflowDialogOpen(true);
  }

  function getActionButtons(rep: RepPerformance) {
    if (rep.aiNotes === "Low question count") {
      return {
        primary: { text: "Execute AI", isPrimary: true },
        secondary: { text: "Assign", variant: "ghost" as const },
      };
    }
    if (rep.aiNotes === "Missing follow-ups") {
      return {
        primary: { text: "Execute AI", isPrimary: true },
        secondary: { text: "Notify", variant: "ghost" as const },
      };
    }
    // Consistent performer gets Share button instead
    return {
      primary: { text: "Share", isPrimary: false },
      secondary: { text: "Export", variant: "ghost" as const },
    };
  }

  // Build context for the AI workflow dialog based on selected rep
  const workflowContext: WorkflowContext | undefined = selectedRep
    ? {
        currentState: `Rep Performance - ${selectedRep.name}: ${selectedRep.aiNotes}. Call quality: ${selectedRep.discoveryQuality}%, Total calls: ${selectedRep.coldCalls}, Meetings booked: ${selectedRep.meetings}.`,
        historicalPerformance: [
          {
            metric: "Call Quality:",
            value: `${selectedRep.discoveryQuality}%`,
          },
          { metric: "Total Calls:", value: String(selectedRep.coldCalls) },
          { metric: "Meetings Booked:", value: String(selectedRep.meetings) },
          {
            metric: "Performance:",
            value:
              selectedRep.discoveryQuality >= 80
                ? "Excellent"
                : selectedRep.discoveryQuality >= 70
                  ? "Good"
                  : "Needs Improvement",
          },
        ],
        executionSteps:
          selectedRep.aiNotes === "Low question count"
            ? [
                "Review discovery question framework with rep",
                "Provide BANT qualification training",
                "Set up practice sessions with manager",
                "Monitor next 5 calls for improvement",
              ]
            : selectedRep.aiNotes === "Missing follow-ups"
              ? [
                  "Set up automated follow-up reminder system",
                  "Create follow-up email templates",
                  "Schedule accountability check-ins",
                  "Track follow-up completion rate",
                ]
              : [
                  "Document best practices from this rep",
                  "Create training materials based on approach",
                  "Schedule peer mentoring sessions",
                  "Share success patterns with team",
                ],
        workflowSummary:
          selectedRep.discoveryQuality >= 80
            ? `Share ${selectedRep.name}'s best practices with the team. Create training materials based on their successful approach.`
            : `Execute coaching workflow to improve ${selectedRep.name}'s performance. Focus on ${selectedRep.aiNotes.toLowerCase()}.`,
      }
    : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={
          selectedRep
            ? `${selectedRep.name} - Performance Optimization`
            : "Rep Performance Workflow"
        }
        workflowDescription={
          selectedRep
            ? `AI-powered coaching workflow for ${selectedRep.name} - ${selectedRep.aiNotes}`
            : "AI-powered performance optimization"
        }
        context={workflowContext}
      />
      <section className="mb-8">
        <div className="rounded-lg border border-gray-200 bg-white">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Rep Performance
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
                    Rep Name
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Cold Calls
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Connected
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Conversion %
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Meetings
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Discovery Quality
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Follow-up Score
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Notes
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                        <p className="text-sm text-gray-500">
                          Loading rep performance data...
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : repPerformanceData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <p className="text-sm text-gray-500">
                          No rep performance data found
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  repPerformanceData.map((rep) => {
                    const actionButtons = getActionButtons(rep);
                    return (
                      <TableRow
                        key={rep.id}
                        className="border-b border-gray-200 hover:bg-gray-50"
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={rep.avatar}
                                alt={rep.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="font-medium text-gray-900">
                              {rep.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {rep.coldCalls}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {rep.connected}
                        </TableCell>
                        <TableCell className="px-6 py-4 font-medium text-gray-900">
                          {rep.conversionPercent}%
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {rep.meetings}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge
                            variant="outline"
                            className={`border ${getQualityColor(rep.discoveryQuality)}`}
                          >
                            {rep.discoveryQuality}%
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge
                            variant="outline"
                            className={`border ${getQualityColor(rep.followUpScore)}`}
                          >
                            {rep.followUpScore}%
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {rep.aiNotes}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {actionButtons.primary.isPrimary ? (
                              <Button
                                size="sm"
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                                onClick={() => handleExecuteAI(rep)}
                              >
                                {actionButtons.primary.text}
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                              >
                                {actionButtons.primary.text}
                              </Button>
                            )}
                            <Button
                              variant={actionButtons.secondary.variant}
                              size="sm"
                              className="text-gray-600"
                            >
                              {actionButtons.secondary.text}
                            </Button>
                          </div>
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
