"use client";

import { useState } from "react";
import Image from "next/image";
import { RiDownloadLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { repPerformanceData, type RepPerformance } from "../constants";

function getQualityColor(quality: number) {
  if (quality >= 80) return "bg-green-50 text-green-700 border-green-100";
  if (quality >= 70) return "bg-yellow-50 text-yellow-700 border-yellow-100";
  return "bg-red-50 text-red-700 border-red-100";
}

export function RepPerformanceTable() {
  const [teamFilter, setTeamFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("last30");
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedRep, setSelectedRep] = useState<RepPerformance | null>(null);

  function handleExecuteAI(rep: RepPerformance) {
    setSelectedRep(rep);
    setWorkflowDialogOpen(true);
  }

  function getActionButtons(rep: RepPerformance) {
    if (rep.aiNotes === "Low question count") {
      return { 
        primary: { text: "Execute AI", isPrimary: true },
        secondary: { text: "Assign", variant: "ghost" as const }
      };
    }
    if (rep.aiNotes === "Missing follow-ups") {
      return { 
        primary: { text: "Execute AI", isPrimary: true },
        secondary: { text: "Notify", variant: "ghost" as const }
      };
    }
    // Consistent performer gets Share button instead
    return { 
      primary: { text: "Share", isPrimary: false },
      secondary: { text: "Export", variant: "ghost" as const }
    };
  }

  // Build context for the AI workflow dialog based on selected rep
  const workflowContext: WorkflowContext | undefined = selectedRep ? {
    currentState: `Rep Performance - ${selectedRep.name}: ${selectedRep.aiNotes}. Call quality: ${selectedRep.discoveryQuality}%, Total calls: ${selectedRep.coldCalls}, Meetings booked: ${selectedRep.meetings}.`,
    historicalPerformance: [
      { metric: "Call Quality:", value: `${selectedRep.discoveryQuality}%` },
      { metric: "Total Calls:", value: String(selectedRep.coldCalls) },
      { metric: "Meetings Booked:", value: String(selectedRep.meetings) },
      { metric: "Performance:", value: selectedRep.discoveryQuality >= 80 ? "Excellent" : selectedRep.discoveryQuality >= 70 ? "Good" : "Needs Improvement" }
    ],
    executionSteps: selectedRep.aiNotes === "Low question count" ? [
      "Review discovery question framework with rep",
      "Provide BANT qualification training",
      "Set up practice sessions with manager",
      "Monitor next 5 calls for improvement"
    ] : selectedRep.aiNotes === "Missing follow-ups" ? [
      "Set up automated follow-up reminder system",
      "Create follow-up email templates",
      "Schedule accountability check-ins",
      "Track follow-up completion rate"
    ] : [
      "Document best practices from this rep",
      "Create training materials based on approach",
      "Schedule peer mentoring sessions",
      "Share success patterns with team"
    ],
    workflowSummary: selectedRep.discoveryQuality >= 80 
      ? `Share ${selectedRep.name}'s best practices with the team. Create training materials based on their successful approach.`
      : `Execute coaching workflow to improve ${selectedRep.name}'s performance. Focus on ${selectedRep.aiNotes.toLowerCase()}.`
  } : undefined;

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
              <Select value={teamFilter} onValueChange={setTeamFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Teams" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Teams</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                  <SelectItem value="mid-market">Mid-Market</SelectItem>
                  <SelectItem value="smb">SMB</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeFilter} onValueChange={setTimeFilter}>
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
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Rep Name
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Cold Calls
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Connected
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Conversion %
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Meetings
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Discovery Quality
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Follow-up Score
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    AI Notes
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repPerformanceData.map((rep) => {
                  const actionButtons = getActionButtons(rep);
                  return (
                    <TableRow
                      key={rep.id}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                            <Image
                              src={rep.avatar}
                              alt={rep.name}
                              fill
                              className="object-cover"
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
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
    </>
  );
}

