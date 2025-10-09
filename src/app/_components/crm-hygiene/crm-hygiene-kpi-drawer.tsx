"use client";

import { useState } from "react";
import {
  RiCloseLine,
  RiSparklingLine,
} from "@remixicon/react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { HygieneActionDialog } from "./hygiene-action-dialog";

interface ScoreBreakdownItem {
  label: string;
  percentage: string;
}

interface HighRiskOpportunity {
  label: string;
  value: string;
}

interface IssueItem {
  title: string;
  badge: string;
  badgeType: "warning" | "info";
  aiSuggestion: string;
  confidence: string;
  buttons: {
    primary: string;
    secondary: string;
  };
}

interface CRMHygieneKPIData {
  title: string;
  value: string;
  badgeText?: string;
  badgeVariant?: "success" | "warning" | "error";
  scoreBreakdown?: ScoreBreakdownItem[];
  highRiskOpportunities?: HighRiskOpportunity[];
  issues?: IssueItem[];
  actionButtons?: {
    primary: string;
    secondary: string;
  };
  bulkAction?: string;
}

interface CRMHygieneKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: CRMHygieneKPIData | null;
}

export function CRMHygieneKPIDrawer({ open, onOpenChange, data }: CRMHygieneKPIDrawerProps) {
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [hygieneActionDialogOpen, setHygieneActionDialogOpen] = useState(false);
  const [selectedIssueIndex, setSelectedIssueIndex] = useState<number | null>(null);
  const [selectedActionType, setSelectedActionType] = useState<"primary" | "secondary" | null>(null);

  if (!data) return null;

  const handleIssueAction = (index: number, actionType: "primary" | "secondary") => {
    setSelectedIssueIndex(index);
    setSelectedActionType(actionType);
    setHygieneActionDialogOpen(true);
  };

  const handleActionConfirm = () => {
    console.log("Action confirmed for issue:", selectedIssueIndex);
    setHygieneActionDialogOpen(false);
  };

  const handleActionReject = () => {
    console.log("Action rejected for issue:", selectedIssueIndex);
    setHygieneActionDialogOpen(false);
  };

  const handleActionArchive = () => {
    console.log("Issue archived:", selectedIssueIndex);
    setHygieneActionDialogOpen(false);
  };

  // Create a mock issue object for the HygieneActionDialog
  const selectedIssue = selectedIssueIndex !== null && data.issues
    ? {
        id: `issue-${selectedIssueIndex}`,
        status: "open" as const,
        issue: data.issues[selectedIssueIndex]?.title ?? "",
        type: "Opportunity",
        owner: "Sales Rep",
        valueImpact: "$50K",
        primaryAction: data.issues[selectedIssueIndex]?.buttons.primary ?? "",
        secondaryAction: data.issues[selectedIssueIndex]?.buttons.secondary ?? "",
      }
    : null;

  // Build context for the AI workflow dialog based on CRM hygiene data
  const workflowContext: WorkflowContext = {
    currentState: `CRM Hygiene Score: ${data.value}. ${data.badgeText ? `Status: ${data.badgeText}.` : ""} AI has analyzed CRM data quality and identified ${data.issues?.length ?? 0} issues requiring attention.`,
    historicalPerformance: [
      { metric: "Current Score:", value: data.value },
      { metric: "Issues Found:", value: `${data.issues?.length ?? 0} items` },
      { metric: "High Risk Opps:", value: `${data.highRiskOpportunities?.length ?? 0} deals` },
      { metric: "Data Quality:", value: data.badgeVariant === "success" ? "Excellent" : data.badgeVariant === "warning" ? "Fair" : "Poor" }
    ],
    executionSteps: [
      "Scan CRM records for data quality issues",
      "Prioritize issues by business impact",
      "Generate automated fix recommendations",
      "Execute bulk updates and assign manual reviews"
    ],
    workflowSummary: data.bulkAction 
      ? `${data.bulkAction} for all identified issues. Improve data quality across ${data.issues?.length ?? 0} records.`
      : `Clean and enrich CRM data to improve hygiene score. Address high-priority data quality issues.`
  };

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={`CRM Hygiene: ${data.title}`}
        workflowDescription="AI-powered data quality optimization"
        context={workflowContext}
      />
      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="Export CRM Hygiene Report"
        dataType="crm-hygiene"
      />
      <HygieneActionDialog
        open={hygieneActionDialogOpen}
        onOpenChange={setHygieneActionDialogOpen}
        issue={selectedIssue}
        actionType={selectedActionType}
        onConfirm={handleActionConfirm}
        onReject={handleActionReject}
        onArchive={handleActionArchive}
      />
      <Drawer open={open} onOpenChange={onOpenChange} direction="right">
        <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="border-b bg-white p-6">
              <div className="mb-6 flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="mb-3 text-2xl font-semibold text-gray-900">{data.title}</h2>
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-bold text-gray-900">{data.value}</span>
                    {data.badgeText && (
                      <Badge
                        variant={data.badgeVariant ?? "success"}
                        className="text-sm"
                      >
                        {data.badgeText}
                      </Badge>
                    )}
                  </div>
                </div>
                <DrawerClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <RiCloseLine className="h-5 w-5" />
                  </Button>
                </DrawerClose>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-6 p-6">
              {/* Score Breakdown */}
              {data.scoreBreakdown && (
                <div className="rounded-lg bg-white p-6 shadow-sm">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Score Breakdown
                  </h3>
                  <div className="space-y-3">
                    {data.scoreBreakdown.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <span className="text-base text-gray-600">
                          {item.label}
                        </span>
                        <span className="text-2xl font-semibold text-gray-900">
                          {item.percentage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* High-Risk Opportunities */}
              {data.highRiskOpportunities && (
                <div className="rounded-lg bg-red-50 p-6 shadow-sm">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    High-Risk Opportunities
                  </h3>
                  <div className="space-y-3">
                    {data.highRiskOpportunities.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <span className="text-base text-gray-700">
                          {item.label}
                        </span>
                        <span className="text-xl font-semibold text-red-600">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Issues with AI Suggestions */}
              {data.issues && (
                <div className="space-y-4">
                  {data.issues.map((issue, index) => (
                    <div key={index} className="rounded-lg bg-white p-6 shadow-sm">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex justify-between w-full items-start">
                          <h4 className="mb-2 text-base font-semibold text-gray-900">
                            {issue.title}
                          </h4>
                          <Badge
                            variant={issue.badgeType === "warning" ? "warning" : "default"}
                            className="text-xs"
                          >
                            {issue.badge}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="mb-4 rounded-lg bg-indigo-50/50 p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <RiSparklingLine className="h-4 w-4 text-indigo-600" />
                          <span className="text-sm font-medium text-gray-900">
                            AI Suggestion: &quot;{issue.aiSuggestion}&quot; ({issue.confidence} confidence)
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button 
                          className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700"
                          onClick={() => handleIssueAction(index, "primary")}
                        >
                          {issue.buttons.primary}
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => handleIssueAction(index, "secondary")}
                        >
                          {issue.buttons.secondary}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="border-t bg-white p-6">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  className="flex items-center justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
                  size="lg"
                  onClick={() => {
                    if (data.actionButtons?.primary === "Export Report") {
                      // Handle export
                    } else {
                      setWorkflowDialogOpen(true);
                    }
                  }}
                >
                  {data.actionButtons?.primary ?? "Execute AI Action"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="flex items-center justify-center gap-2"
                  onClick={() => setExportDialogOpen(true)}
                >
                  {data.actionButtons?.secondary ?? "Export"}
                </Button>
                {data.bulkAction && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="flex items-center justify-center gap-2"
                    onClick={() => setWorkflowDialogOpen(true)}
                  >
                    {data.bulkAction}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

