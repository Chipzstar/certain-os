"use client";

import { useState } from "react";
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

interface Deal {
  id: string;
  name: string;
  owner: string;
  avatar: string;
  avatarColor: string;
  stage: string;
  value: string;
  flag: string;
  flagColor: string;
  confidence: string;
}

const deals: Deal[] = [
  {
    id: "acme",
    name: "Acme Corporation",
    owner: "Sarah Johnson",
    avatar: "AC",
    avatarColor: "bg-blue-500",
    stage: "Commit",
    value: "£180,000",
    flag: "Ghost",
    flagColor: "bg-red-50 text-red-700 border-red-100",
    confidence: "High",
  },
  {
    id: "techflow",
    name: "TechFlow Systems",
    owner: "David Chen",
    avatar: "TF",
    avatarColor: "bg-emerald-500",
    stage: "Proposal",
    value: "£95,000",
    flag: "Stalled",
    flagColor: "bg-yellow-50 text-yellow-700 border-yellow-100",
    confidence: "Med",
  },
  {
    id: "global",
    name: "Global Industries",
    owner: "Mike Thompson",
    avatar: "GI",
    avatarColor: "bg-purple-500",
    stage: "Discovery",
    value: "£250,000",
    flag: "Duplicate",
    flagColor: "bg-blue-50 text-blue-700 border-blue-100",
    confidence: "High",
  },
  {
    id: "startup",
    name: "StartupXYZ",
    owner: "Lisa Wang",
    avatar: "SX",
    avatarColor: "bg-orange-500",
    stage: "Negotiation",
    value: "£45,000",
    flag: "Ghost",
    flagColor: "bg-red-50 text-red-700 border-red-100",
    confidence: "Med",
  },
];

export function AIRiskBreakdownSection() {
  const [dealFilter, setDealFilter] = useState("all");
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  function handleExecuteAI(deal: Deal) {
    setSelectedDeal(deal);
    setWorkflowDialogOpen(true);
  }

  // Build context for the AI workflow dialog based on selected deal
  const workflowContext: WorkflowContext | undefined = selectedDeal ? {
    currentState: `Pipeline Risk - ${selectedDeal.name} (${selectedDeal.value}) is flagged as "${selectedDeal.flag}". Current stage: ${selectedDeal.stage}. Deal owner: ${selectedDeal.owner}. AI confidence: ${selectedDeal.confidence}.`,
    historicalPerformance: [
      { metric: "Deal Value:", value: selectedDeal.value },
      { metric: "Current Stage:", value: selectedDeal.stage },
      { metric: "Risk Flag:", value: selectedDeal.flag },
      { metric: "AI Confidence:", value: selectedDeal.confidence }
    ],
    executionSteps: selectedDeal.flag === "Ghost" ? [
      "Review last contact date and engagement history",
      "Draft personalized re-engagement message",
      "Identify alternative contacts at organization",
      "Schedule follow-up calls with deal owner"
    ] : selectedDeal.flag === "Stalled" ? [
      "Analyze reasons for deal stagnation",
      "Review and refresh value proposition",
      "Propose new meeting to move deal forward",
      "Set specific next steps and timeline"
    ] : [
      "Check for duplicate records in CRM",
      "Consolidate deal information",
      "Assign to primary deal owner",
      "Archive duplicate entries"
    ],
    workflowSummary: selectedDeal.flag === "Ghost"
      ? `Re-engage with ${selectedDeal.name} to recover this ${selectedDeal.value} opportunity. Multi-channel outreach strategy recommended.`
      : selectedDeal.flag === "Stalled"
      ? `Revive stalled deal with ${selectedDeal.name}. Create urgency and provide new value angles to move forward.`
      : `Clean up duplicate entry for ${selectedDeal.name}. Consolidate all deal information under primary record.`
  } : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={selectedDeal ? `${selectedDeal.name} - ${selectedDeal.flag} Deal Recovery` : "Pipeline Health Workflow"}
        workflowDescription={selectedDeal ? `AI-powered recovery workflow for ${selectedDeal.value} opportunity` : "AI-powered pipeline optimization"}
        context={workflowContext}
      />
      <section className="mb-8">
        <div className="rounded-lg border border-gray-200 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            AI Risk Breakdown
          </h2>
          <div className="flex items-center gap-3">
            <Select value={dealFilter} onValueChange={setDealFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Deals" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Deals</SelectItem>
                <SelectItem value="ghost">Ghost Deals</SelectItem>
                <SelectItem value="stalled">Stalled</SelectItem>
                <SelectItem value="duplicate">Duplicates</SelectItem>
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
                  Deal Name
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Stage
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Value
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  AI Flag
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Confidence
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deals.map((deal) => (
                <TableRow
                  key={deal.id}
                  className="border-b border-gray-200 hover:bg-gray-50"
                >
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${deal.avatarColor} text-sm font-semibold text-white`}
                      >
                        {deal.avatar}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {deal.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          Owner: {deal.owner}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-700">
                    {deal.stage}
                  </TableCell>
                  <TableCell className="px-6 py-4 font-medium text-gray-900">
                    {deal.value}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="outline" className={`${deal.flagColor} border`}>
                      {deal.flag}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="outline" className="border border-gray-200 bg-gray-50 text-gray-700">
                      {deal.confidence}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                        onClick={() => handleExecuteAI(deal)}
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

