"use client";

import {
  RiBellLine,
  RiCheckLine,
  RiLightbulbLine,
  RiMagicLine,
  RiMailLine,
  RiStarLine,
  RiTimeLine,
  RiTrophyLine,
  RiUserAddLine,
} from "@remixicon/react";
import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { AssignToRepDialog } from "../modals/assign-to-rep-dialog";
import { NotifyTeamDialog } from "../modals/notify-team-dialog";
import { DraftEmailDialog } from "../modals/draft-email-dialog";
import { type RouterOutputs } from "~/trpc/react";

type EmailInsight = RouterOutputs["emails"]["getInsights"]["insights"][number];

interface AIEmailInsightsSectionProps {
  insights: EmailInsight[];
}

// Helper function to map insight type to icon
function getInsightIcon(insightType: string): "mail" | "time" | "trophy" | "bell" {
  switch (insightType) {
    case "response_time_slow":
      return "time";
    case "engagement_spike":
    case "hot_lead":
      return "trophy";
    case "follow_up_needed":
    case "competitor_mentioned":
    case "pricing_question":
      return "mail";
    case "decision_maker_engaged":
      return "bell";
    default:
      return "mail";
  }
}

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return "Just now";
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  if (diffInHours < 48) return "Yesterday";
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} days ago`;
}

function getIconComponent(icon: "mail" | "time" | "trophy" | "bell") {
  switch (icon) {
    case "mail":
      return RiMailLine;
    case "time":
      return RiTimeLine;
    case "trophy":
      return RiTrophyLine;
    case "bell":
      return RiBellLine;
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical":
      return { variant: "error" as const, label: "Critical" };
    case "warning":
      return { variant: "warning" as const, label: "Warning" };
    case "info":
      return { variant: "success" as const, label: "Info" };
    default:
      return { variant: "warning" as const, label: "Info" };
  }
}

function getIconBgColor(icon: "mail" | "time" | "trophy" | "bell") {
  switch (icon) {
    case "mail":
      return "bg-blue-100";
    case "time":
      return "bg-yellow-100";
    case "trophy":
      return "bg-green-100";
    case "bell":
      return "bg-red-100";
  }
}

export function AIEmailInsightsSection({ insights }: AIEmailInsightsSectionProps) {
  const [selectedInsight, setSelectedInsight] = useState<EmailInsight | null>(null);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);

  // Build context for the AI workflow dialog based on selected email insight
  const workflowContext: WorkflowContext | undefined = selectedInsight
    ? {
        currentState: `Email Insight - ${selectedInsight.title}. Severity: ${selectedInsight.severity}. ${selectedInsight.description}`,
        historicalPerformance: [
          { metric: "Insight Type:", value: selectedInsight.insightType },
          { metric: "Severity:", value: getSeverityBadge(selectedInsight.severity).label },
          { metric: "Actionable:", value: selectedInsight.actionable ? "Yes" : "No" },
          { metric: "Created:", value: formatTimeAgo(new Date(selectedInsight.createdAt)) },
        ],
        executionSteps: [
          "Review the insight details and context",
          "Analyze the email thread and conversation history",
          "Determine appropriate action and timing",
          "Execute recommended follow-up action",
        ],
        workflowSummary: selectedInsight.description,
      }
    : undefined;

  return (
    <>
      <AssignToRepDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
      />
      <NotifyTeamDialog
        open={notifyDialogOpen}
        onOpenChange={setNotifyDialogOpen}
      />
      <DraftEmailDialog
        open={draftEmailDialogOpen}
        onOpenChange={setDraftEmailDialogOpen}
      />
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={
          selectedInsight
            ? `Email Insight: ${selectedInsight.insightType}`
            : "Email Analysis"
        }
        workflowDescription={
          selectedInsight?.title ?? "AI-powered email insight and recommendations"
        }
        context={workflowContext}
      />
      <section className="mb-8">
        <CustomCard>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiLightbulbLine className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Email Insights
              </h2>
            </div>
            <Badge
              className="text-sm font-medium"
              style={{ backgroundColor: "#EDF2FF", color: "#3730A3" }}
            >
              Powered by Chloe
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Insights List */}
            <div>
              {insights.length === 0 ? (
                <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                  <div className="text-center">
                    <RiLightbulbLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                    <p className="text-sm text-gray-500">
                      No email insights available yet
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {insights.map((insight) => {
                    const icon = getInsightIcon(insight.insightType);
                    const IconComponent = getIconComponent(icon);
                    const severityBadge = getSeverityBadge(insight.severity);
                    const iconBgColor = getIconBgColor(icon);

                    return (
                      <div
                        key={insight.id}
                        className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-indigo-300 hover:shadow-sm ${
                          selectedInsight?.id === insight.id
                            ? "border-indigo-500 bg-indigo-50/50"
                            : "border-gray-200 bg-white"
                        }`}
                        onClick={() => setSelectedInsight(insight)}
                      >
                        <div className="mb-3 flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="mb-2 font-medium text-gray-900">
                              {insight.title}
                            </h4>
                            <p className="mb-2 text-sm text-gray-600">
                              {insight.description}
                            </p>
                            <div className="text-xs text-gray-500">
                              {formatTimeAgo(new Date(insight.createdAt))}
                            </div>
                          </div>
                          <div className="ml-4 flex flex-col items-end gap-2">
                            <Badge variant={severityBadge.variant}>
                              {severityBadge.label}
                            </Badge>
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full ${iconBgColor}`}
                            >
                              <IconComponent className="h-4 w-4 text-gray-700" />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Insight Detail Panel */}
            <div>
              {selectedInsight ? (
                <div className="flex max-h-[700px] flex-col rounded-lg border border-gray-200 bg-white">
                  {/* Header */}
                  <div className="flex-shrink-0 border-b border-gray-200 bg-white p-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {selectedInsight.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {selectedInsight.insightType} • {formatTimeAgo(new Date(selectedInsight.createdAt))}
                      </p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-6">
                      {/* Description */}
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <RiLightbulbLine className="h-4 w-4 text-indigo-600" />
                          <h4 className="text-sm font-semibold text-gray-900">
                            Details
                          </h4>
                        </div>
                        <p className="text-sm leading-relaxed text-gray-600">
                          {selectedInsight.description}
                        </p>
                      </div>

                      {/* Metadata */}
                      {selectedInsight.metadata && (
                        <div>
                          <div className="mb-4 flex items-center gap-2">
                            <RiStarLine className="h-4 w-4 text-indigo-600" />
                            <h4 className="text-sm font-semibold text-gray-900">
                              Additional Context
                            </h4>
                          </div>
                          <div className="space-y-2">
                            {Object.entries(selectedInsight.metadata).map(
                              ([key, value]) => (
                                <div
                                  key={key}
                                  className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                                >
                                  <RiCheckLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                                  <div className="text-sm text-gray-700">
                                    <span className="font-medium">{key}:</span> {String(value)}
                                  </div>
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons - Fixed at Bottom */}
                  <div className="flex-shrink-0 border-t border-gray-200 bg-white p-6">
                    <div className="space-y-3">
                      <Button
                        className="w-full bg-indigo-600 hover:bg-indigo-700"
                        onClick={() => setWorkflowDialogOpen(true)}
                      >
                        <RiMagicLine className="mr-2 h-4 w-4" />
                        Execute AI Action
                      </Button>
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setAssignDialogOpen(true)}
                        >
                          <RiUserAddLine className="mr-2 h-4 w-4" />
                          Assign to Rep
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setDraftEmailDialogOpen(true)}
                        >
                          <RiMailLine className="mr-2 h-4 w-4" />
                          Draft Reply
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setNotifyDialogOpen(true)}
                        >
                          <RiBellLine className="mr-2 h-4 w-4" />
                          Notify Team
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            // Placeholder for view thread action
                            console.log("View Thread clicked");
                          }}
                        >
                          <RiMailLine className="mr-2 h-4 w-4" />
                          View Thread
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                  <div className="text-center">
                    <RiLightbulbLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                    <p className="text-sm text-gray-500">
                      Select an email insight to view details
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CustomCard>
      </section>
    </>
  );
}

