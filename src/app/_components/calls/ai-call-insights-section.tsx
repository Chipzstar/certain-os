"use client";

import {
    RiBellLine,
    RiCheckLine,
    RiLightbulbLine,
    RiMagicLine,
    RiMailLine,
    RiMicLine,
    RiPlayLine,
    RiQuestionLine,
    RiStarLine,
    RiTrophyLine,
    RiUserAddLine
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

type CallInsight = RouterOutputs["calls"]["getCallInsights"]["insights"][number];

interface AICallInsightsSectionProps {
  insights: CallInsight[];
}

// Helper function to map insight type to icon
function getInsightIcon(insightType: string): "question" | "mail" | "mic" | "trophy" {
  switch (insightType) {
    case "low_question_count":
    case "discovery_gap":
      return "question";
    case "missing_follow_up":
    case "next_steps_unclear":
      return "mail";
    case "high_talk_ratio":
    case "poor_objection_handling":
    case "call_quality_low":
      return "mic";
    case "best_practice":
      return "trophy";
    default:
      return "mic";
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

// Removed: Mock data - now using real database data from the database
/* Mock data array has been removed - see git history if needed */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _mockDataCommentForReference = [
  {
    id: "1",
    rep: {
      name: "Sarah Johnson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg",
    },
    company: "Acme Corp",
    title: "Rep asked 3 discovery questions vs team avg 8",
    callType: "Discovery Call",
    time: "Yesterday",
    priority: "critical",
    icon: "question",
    details: {
      analysis: [
        {
          type: "critical",
          title: "Missed Key Questions",
          description:
            "Only asked 3 discovery questions vs team average of 8. Missing qualification on budget, timeline, and decision-making process.",
        },
        {
          type: "positive",
          title: "Strong Rapport Building",
          description:
            "Excellent opening and relationship building. Prospect was engaged throughout the call.",
        },
        {
          type: "warning",
          title: "Next Steps Unclear",
          description:
            "Call ended without clear next steps or timeline commitment from prospect.",
        },
      ],
      recommendations: [
        "Schedule discovery question coaching session",
        "Provide BANT qualification framework template",
        "Role-play next steps conversation techniques",
      ],
    },
  },
  {
    id: "2",
    rep: {
      name: "Mike Chen",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    },
    company: "TechFlow",
    title: "Follow-up promised but not sent",
    callType: "Follow-up Call",
    time: "2 days ago",
    priority: "critical",
    icon: "mail",
    details: {
      analysis: [
        {
          type: "critical",
          title: "Missed Follow-up Commitment",
          description:
            "Promised to send proposal within 24 hours but no email was sent. This impacts trust and deal momentum.",
        },
        {
          type: "positive",
          title: "Strong Product Knowledge",
          description:
            "Demonstrated excellent understanding of product features and addressed all prospect concerns effectively.",
        },
        {
          type: "warning",
          title: "Timeline Slipping",
          description:
            "Deal timeline has extended by 2 weeks with no clear reason documented in CRM.",
        },
      ],
      recommendations: [
        "Set up automated follow-up reminders",
        "Create proposal template for faster turnaround",
        "Implement timeline tracking workflow",
      ],
    },
  },
  {
    id: "3",
    rep: {
      name: "Mike Chen",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    },
    company: "TechFlow",
    title: "Talk time ratio: 72% rep vs 28% prospect",
    callType: "Discovery Call",
    time: "2 days ago",
    priority: "medium",
    icon: "mic",
    details: {
      analysis: [
        {
          type: "warning",
          title: "Excessive Talk Time",
          description:
            "Rep spoke 72% of the time vs prospect 28%. Ideal ratio is 40-45% for discovery calls.",
        },
        {
          type: "positive",
          title: "Enthusiasm and Energy",
          description:
            "High energy level and genuine enthusiasm about the product came through clearly.",
        },
        {
          type: "warning",
          title: "Limited Active Listening",
          description:
            "Multiple instances of talking over prospect and not allowing pauses for responses.",
        },
      ],
      recommendations: [
        "Practice active listening techniques",
        "Use discovery question framework",
        "Record and review call talk-time ratio",
      ],
    },
  },
  {
    id: "4",
    rep: {
      name: "Alex Rivera",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg",
    },
    company: "DataCore",
    title: "Great conversion to meetings — model best practices",
    callType: "Cold Call",
    time: "Yesterday",
    priority: "best-practice",
    icon: "trophy",
    details: {
      analysis: [
        {
          type: "positive",
          title: "Excellent Opening Hook",
          description:
            "Strong value proposition delivered in first 15 seconds. Captured prospect attention immediately.",
        },
        {
          type: "positive",
          title: "Effective Objection Handling",
          description:
            "Addressed pricing concern with ROI calculator and case study. Turned objection into opportunity.",
        },
        {
          type: "positive",
          title: "Clear Call to Action",
          description:
            "Secured meeting commitment with specific date and time. Sent calendar invite immediately.",
        },
      ],
      recommendations: [
        "Document this approach as team best practice",
        "Consider mentoring other reps on cold call technique",
        "Create training video from this call recording",
      ],
    },
  },
];

function getIconComponent(icon: "question" | "mail" | "mic" | "trophy") {
  switch (icon) {
    case "question":
      return RiQuestionLine;
    case "mail":
      return RiMailLine;
    case "mic":
      return RiMicLine;
    case "trophy":
      return RiTrophyLine;
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "high":
      return { variant: "error" as const, label: "Critical" };
    case "medium":
      return { variant: "warning" as const, label: "Medium" };
    case "low":
      return { variant: "success" as const, label: "Low" };
    case "best-practice":
      return { variant: "success" as const, label: "Best Practice" };
    default:
      return { variant: "warning" as const, label: "Medium" };
  }
}

function getIconBgColor(icon: "question" | "mail" | "mic" | "trophy") {
  switch (icon) {
    case "question":
      return "bg-yellow-100";
    case "mail":
      return "bg-red-100";
    case "mic":
      return "bg-orange-100";
    case "trophy":
      return "bg-green-100";
  }
}

function getAnalysisIcon(type: "critical" | "positive" | "warning") {
  switch (type) {
    case "critical":
      return <span className="h-2 w-2 rounded-full bg-red-500"></span>;
    case "positive":
      return <span className="h-2 w-2 rounded-full bg-green-500"></span>;
    case "warning":
      return <span className="h-2 w-2 rounded-full bg-yellow-500"></span>;
  }
}

export function AICallInsightsSection({ insights }: AICallInsightsSectionProps) {
  const [selectedInsight, setSelectedInsight] = useState<CallInsight | null>(
    null,
  );
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);

  // Build context for the AI workflow dialog based on selected call insight
  const workflowContext: WorkflowContext | undefined = selectedInsight ? {
    currentState: `Call Insight - ${selectedInsight.bdr?.name ?? "Unknown Rep"} ${selectedInsight.call ? `with ${selectedInsight.call.accountName ?? "Unknown Company"}` : ""}: ${selectedInsight.title}. ${selectedInsight.call?.callPurpose ?? "Call"} from ${formatTimeAgo(new Date(selectedInsight.createdAt))}. Priority: ${selectedInsight.priority}.`,
    historicalPerformance: [
      { metric: "Call Type:", value: selectedInsight.call?.callPurpose ?? "N/A" },
      { metric: "Priority:", value: getPriorityBadge(selectedInsight.priority).label },
      { metric: "Rep:", value: selectedInsight.bdr?.name ?? "Unknown" },
      { metric: "Analysis Points:", value: `${selectedInsight.analysisData.length} insights` }
    ],
    executionSteps: selectedInsight.recommendations.slice(0, 3).map((rec) => 
      rec
    ).concat(selectedInsight.recommendations.length > 3 ? ["Monitor progress and provide feedback"] : []),
    workflowSummary: selectedInsight.recommendations[0] ?? "Execute AI-recommended coaching and improvement actions based on call analysis."
  } : undefined;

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
        workflowTitle={selectedInsight ? `Call Coaching: ${selectedInsight.bdr?.name ?? "Unknown Rep"}` : "Call Analysis & Coaching"}
        workflowDescription={selectedInsight?.title ?? "AI-powered call analysis and coaching recommendations"}
        context={workflowContext}
      />
      <section className="mb-8">
        <CustomCard>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiLightbulbLine className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Call Insights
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
                      No call insights available yet
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {insights.map((insight) => {
                    const icon = getInsightIcon(insight.insightType);
                    const IconComponent = getIconComponent(icon);
                    const priorityBadge = getPriorityBadge(insight.priority);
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
                          <div className="flex items-start gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={insight.bdr?.image ?? `https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg`}
                              alt={insight.bdr?.name ?? "Unknown Rep"}
                              className="h-10 w-10 rounded-full"
                            />
                            <div className="flex-1">
                              <div className="mb-1 flex items-center gap-2">
                                <span className="font-semibold text-gray-900">
                                  {insight.bdr?.name ?? "Unknown Rep"}
                                </span>
                                <span className="text-xs text-gray-500">•</span>
                                <span className="text-xs text-gray-500">
                                  {insight.call?.accountName ?? "Unknown Company"}
                                </span>
                              </div>
                              <h4 className="mb-2 font-medium text-gray-900">
                                {insight.title}
                              </h4>
                              <div className="text-xs text-gray-500">
                                {insight.call?.callPurpose ?? "Call"} • {formatTimeAgo(new Date(insight.createdAt))}
                              </div>
                            </div>
                          </div>
                          <Badge variant={priorityBadge.variant}>
                            {priorityBadge.label}
                          </Badge>
                        </div>
                        <div className="flex justify-end">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full ${iconBgColor}`}
                          >
                            <IconComponent className="h-4 w-4 text-gray-700" />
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
                    <div className="mb-4 flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedInsight.bdr?.image ?? `https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg`}
                        alt={selectedInsight.bdr?.name ?? "Unknown Rep"}
                        className="h-12 w-12 rounded-full"
                      />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {selectedInsight.bdr?.name ?? "Unknown Rep"}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {selectedInsight.call?.callPurpose ?? "Call"} with{" "}
                          {selectedInsight.call?.accountName ?? "Unknown Company"} • {formatTimeAgo(new Date(selectedInsight.createdAt))}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-6">
                      {/* AI Analysis */}
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <RiLightbulbLine className="h-4 w-4 text-indigo-600" />
                          <h4 className="text-sm font-semibold text-gray-900">
                            Analysis
                          </h4>
                        </div>
                        <div className="space-y-4">
                          {selectedInsight.analysisData.map((item, idx) => (
                            <div key={idx}>
                              <div className="mb-2 flex items-start gap-2">
                                {getAnalysisIcon(item.type)}
                                <h5 className="font-medium text-gray-900">
                                  {item.title}
                                </h5>
                              </div>
                              <p className="ml-4 text-sm leading-relaxed text-gray-600">
                                {item.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* AI Recommendations */}
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <RiStarLine className="h-4 w-4 text-indigo-600" />
                          <h4 className="text-sm font-semibold text-gray-900">
                            Recommendations
                          </h4>
                        </div>
                        <div className="space-y-2">
                          {selectedInsight.recommendations.map(
                            (recommendation, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                              >
                                <RiCheckLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                                <span className="text-sm text-gray-700">
                                  {recommendation}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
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
                          Draft Message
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
                            // Placeholder for view recording action
                            console.log("View Recording clicked");
                          }}
                        >
                          <RiPlayLine className="mr-2 h-4 w-4" />
                          View Recording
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
                      Select a call insight to view AI analysis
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
