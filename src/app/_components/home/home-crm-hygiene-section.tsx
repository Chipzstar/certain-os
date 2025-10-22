"use client";

import { useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { crmIssues } from "../../../lib/constants";
import type { CRMIssue } from "../../../lib/constants";

export function CRMHygieneSection() {
  const [accountFilter, setAccountFilter] = useState("all");
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<CRMIssue | null>(null);

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "High":
        return "error";
      case "Medium":
        return "warning";
      case "Low":
        return "success";
      default:
        return "neutral";
    }
  };

  function handleExecuteAI(issue: CRMIssue) {
    setSelectedIssue(issue);
    setWorkflowDialogOpen(true);
  }

  // Build context for the AI workflow dialog based on selected CRM issue
  const workflowContext: WorkflowContext | undefined = selectedIssue ? {
    currentState: `CRM Hygiene Issue - ${selectedIssue.account}, ${selectedIssue.opportunity}: ${selectedIssue.issue}. Priority: ${selectedIssue.priority}. AI Suggestion: ${selectedIssue.aiSuggestion}. Impact: ${selectedIssue.impact}.`,
    historicalPerformance: [
      { metric: "Priority Level:", value: String(selectedIssue.priority) },
      { metric: "Value Impact:", value: String(selectedIssue.impact) },
      { metric: "Issue Type:", value: String(selectedIssue.issue) },
      { metric: "AI Confidence:", value: String(selectedIssue.confidence) }
    ],
    executionSteps: String(selectedIssue.issue).toLowerCase().includes("missing") ? [
      "Identify source for missing data",
      "Enrich record from available sources",
      "Update CRM fields automatically where possible",
      "Flag remaining items for manual review"
    ] : String(selectedIssue.issue).toLowerCase().includes("stale") ? [
      "Review last update date and activity",
      "Check for recent touchpoints or interactions",
      "Update opportunity status based on findings",
      "Set reminder for future follow-up"
    ] : String(selectedIssue.issue).toLowerCase().includes("owner") ? [
      "Identify appropriate account owner",
      "Transfer ownership with context",
      "Notify new owner of assignment",
      "Schedule handoff meeting if needed"
    ] : [
      "Analyze data quality issue",
      "Generate fix recommendation",
      "Execute automated correction",
      "Verify data integrity post-fix"
    ],
    workflowSummary: `Clean and enrich ${selectedIssue.account} CRM data. ${selectedIssue.aiSuggestion} Impact: ${selectedIssue.impact}.`
  } : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={selectedIssue ? `${selectedIssue.account} - ${selectedIssue.opportunity}` : "CRM Hygiene Workflow"}
        workflowDescription={selectedIssue?.aiSuggestion ?? "AI-powered CRM data optimization"}
        context={workflowContext}
      />
      <section className="mb-8">
      <div className="rounded-lg border border-gray-200 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            CRM Hygiene Issues
          </h2>
          <div className="flex items-center gap-3">
            <Select value={accountFilter} onValueChange={setAccountFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Accounts" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Accounts</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="mid-market">Mid-Market</SelectItem>
                <SelectItem value="smb">SMB</SelectItem>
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
                  Account / Opportunity
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Issue Detected
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  AI Suggestion
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Priority
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Last Updated
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crmIssues.map((issue) => (
                <TableRow
                  key={issue.id}
                  className="border-b border-gray-200 hover:bg-gray-50"
                >
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${issue.avatarColor} text-sm font-semibold text-white`}
                      >
                        {issue.avatar}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {issue.account} - {issue.opportunity}
                        </div>
                        <div className="text-sm text-gray-500">
                          Owner: {issue.owner}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-700">
                    {issue.issueDetected}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-700">
                    {issue.aiSuggestion}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant={getPriorityBadgeVariant(issue.priority)}>
                      {issue.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-700">
                    {issue.lastUpdated}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                        onClick={() => handleExecuteAI(issue)}
                      >
                        Execute AI
                      </Button>
                      <Button variant="ghost" size="sm" className="text-gray-600">
                        Assign
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
    </>
  );
}

