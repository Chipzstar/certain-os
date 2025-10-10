"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import {
  RiFullscreenLine,
  RiCloseLine,
  RiDownloadLine,
} from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";

interface CRMHygieneInsight {
  title: string;
  subtitle: string;
  actionLabel: string;
  borderColor: string;
  bgColor: string;
}

const insights: CRMHygieneInsight[] = [
  {
    title: "142 contacts missing email addresses",
    subtitle: "Critical for email campaigns • High priority",
    actionLabel: "Enrich Data",
    borderColor: "border-red-500",
    bgColor: "bg-red-50/50",
  },
  {
    title: "89 duplicate company records detected",
    subtitle: "Risk of reporting inaccuracies",
    actionLabel: "Merge Records",
    borderColor: "border-amber-500",
    bgColor: "bg-amber-50/50",
  },
  {
    title: "Data quality improved +12% this month",
    subtitle: "AI-driven cleanup reducing errors",
    actionLabel: "View Report",
    borderColor: "border-green-500",
    bgColor: "bg-green-50/50",
  },
];

export function AICRMHygieneInsightsSection() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<CRMHygieneInsight | null>(null);

  const handleActionClick = (insight: CRMHygieneInsight) => {
    setSelectedInsight(insight);
    setWorkflowDialogOpen(true);
  };

  // Build context based on selected insight
  const workflowContext: WorkflowContext | undefined = selectedInsight ? {
    currentState: `CRM Hygiene Alert: ${selectedInsight.title}. ${selectedInsight.subtitle}. AI has analyzed CRM data quality and identified this as a priority action item.`,
    historicalPerformance: [
      { metric: "Records Affected:", value: (/\d+/.exec(selectedInsight.title))?.[0] ?? "Multiple" },
      { metric: "Priority Level:", value: selectedInsight.borderColor.includes("red") ? "High" : selectedInsight.borderColor.includes("amber") ? "Medium" : "Low" },
      { metric: "Data Quality Impact:", value: selectedInsight.borderColor.includes("red") ? "Critical" : selectedInsight.borderColor.includes("amber") ? "Moderate" : "Positive" },
      { metric: "Detection Confidence:", value: "95%" }
    ],
    executionSteps: selectedInsight.actionLabel === "Enrich Data" ? [
      "Identify all contacts with missing email addresses",
      "Cross-reference with available data sources",
      "Use AI-powered enrichment tools to find missing emails",
      "Validate and update contact records"
    ] : selectedInsight.actionLabel === "Merge Records" ? [
      "Analyze duplicate company records",
      "Compare field values and determine master records",
      "Plan merge strategy to preserve critical data",
      "Execute merge and update related records"
    ] : [
      "Review data quality improvement metrics",
      "Analyze AI cleanup effectiveness",
      "Identify key factors driving improvements",
      "Apply learnings to remaining data issues"
    ],
    workflowSummary: selectedInsight.actionLabel === "Enrich Data" 
      ? "Enrich missing contact data using AI-powered tools. Improve email campaign reach and data completeness."
      : selectedInsight.actionLabel === "Merge Records"
      ? "Merge duplicate company records to ensure accurate reporting and prevent data inconsistencies."
      : "Continue leveraging AI-driven data quality improvements to maintain high CRM hygiene standards."
  } : undefined;

  return (
    <>
    <AIWorkflowDialog
      open={workflowDialogOpen}
      onOpenChange={setWorkflowDialogOpen}
      workflowTitle={selectedInsight ? `${selectedInsight.actionLabel} - CRM Hygiene` : "AI Data Quality Improvement"}
      workflowDescription={selectedInsight?.subtitle ?? "Review and fix CRM data quality issues"}
      context={workflowContext}
    />
    <CustomCard className="p-0">
      <div className="flex items-center justify-between border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          AI CRM Hygiene Insights
        </h2>
        <Button
          variant="outline"
          size="icon"
          className="border-gray-200 hover:bg-gray-50"
          onClick={() => setIsFullscreen(true)}
        >
          <RiFullscreenLine className="h-4 w-4 text-gray-500" />
        </Button>
      </div>
      <div className="space-y-4 p-6">
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`rounded-lg ${insight.bgColor} p-4`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="mb-1 text-sm font-semibold text-gray-900">
                  {insight.title}
                </p>
                <p className="text-sm text-gray-600">{insight.subtitle}</p>
              </div>
              <Button
                variant="link"
                className="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                onClick={() => handleActionClick(insight)}
              >
                {insight.actionLabel}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </CustomCard>

    {/* Fullscreen Dialog */}
    <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
      <DialogContent className="max-w-[85vw] p-0" showCloseButton={false}>
        <DialogHeader className="border-b border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-xl font-semibold text-gray-900">
                AI CRM Hygiene Insights - Detailed View
              </DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-200 hover:bg-gray-50"
              >
                <span className="text-sm">Download PNG</span>
                <RiDownloadLine className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-200 hover:bg-gray-50"
              >
                <span className="text-sm">Export CSV</span>
                <RiDownloadLine className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(false)}
                className="ml-2"
              >
                <RiCloseLine className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </DialogHeader>
        <div className="p-8 h-full">
          <div className="h-[calc(85vh-180px)] min-h-[600px] overflow-y-auto">
            <div className="space-y-6">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className={`rounded-lg ${insight.bgColor} p-6`}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <p className="mb-2 text-lg font-semibold text-gray-900">
                        {insight.title}
                      </p>
                      <p className="text-base text-gray-600">
                        {insight.subtitle}
                      </p>
                    </div>
                    <Button
                      variant="link"
                      className="shrink-0 text-base font-medium text-indigo-600 hover:text-indigo-700"
                      onClick={() => handleActionClick(insight)}
                    >
                      {insight.actionLabel}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}



