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

interface CallInsightDetail {
  analysis: Array<{
    type: "critical" | "positive" | "warning";
    title: string;
    description: string;
  }>;
  recommendations: string[];
}

interface CallInsight {
  id: string;
  rep: {
    name: string;
    avatar: string;
  };
  company: string;
  title: string;
  callType: string;
  time: string;
  priority: "critical" | "medium" | "best-practice";
  icon: "question" | "mail" | "mic" | "trophy";
  details: CallInsightDetail;
}

const callInsightsData: CallInsight[] = [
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

function getIconComponent(icon: CallInsight["icon"]) {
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

function getPriorityBadge(priority: CallInsight["priority"]) {
  switch (priority) {
    case "critical":
      return { variant: "error" as const, label: "Critical" };
    case "medium":
      return { variant: "warning" as const, label: "Medium" };
    case "best-practice":
      return { variant: "success" as const, label: "Best Practice" };
  }
}

function getIconBgColor(icon: CallInsight["icon"]) {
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

export function AICallInsightsSection() {
  const [selectedInsight, setSelectedInsight] = useState<CallInsight | null>(
    null,
  );
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);

  // Build context for the AI workflow dialog based on selected call insight
  const workflowContext: WorkflowContext | undefined = selectedInsight ? {
    currentState: `Call Insight - ${selectedInsight.rep.name} with ${selectedInsight.company}: ${selectedInsight.title}. ${selectedInsight.callType} from ${selectedInsight.time}. Priority: ${selectedInsight.priority}.`,
    historicalPerformance: [
      { metric: "Call Type:", value: selectedInsight.callType },
      { metric: "Priority:", value: getPriorityBadge(selectedInsight.priority).label },
      { metric: "Rep:", value: selectedInsight.rep.name },
      { metric: "Analysis Points:", value: `${selectedInsight.details.analysis.length} insights` }
    ],
    executionSteps: selectedInsight.details.recommendations.slice(0, 3).map((rec, idx) => 
      rec
    ).concat(selectedInsight.details.recommendations.length > 3 ? ["Monitor progress and provide feedback"] : []),
    workflowSummary: selectedInsight.details.recommendations[0] ?? "Execute AI-recommended coaching and improvement actions based on call analysis."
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
        workflowTitle={selectedInsight ? `Call Coaching: ${selectedInsight.rep.name}` : "Call Analysis & Coaching"}
        workflowDescription={selectedInsight?.title ?? "AI-powered call analysis and coaching recommendations"}
        context={workflowContext}
      />
      <section className="mb-8">
        <CustomCard>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiLightbulbLine className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                AI Call Insights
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
              <div className="space-y-3">
                {callInsightsData.map((insight) => {
                  const IconComponent = getIconComponent(insight.icon);
                  const priorityBadge = getPriorityBadge(insight.priority);
                  const iconBgColor = getIconBgColor(insight.icon);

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
                            src={insight.rep.avatar}
                            alt={insight.rep.name}
                            className="h-10 w-10 rounded-full"
                          />
                          <div className="flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <span className="font-semibold text-gray-900">
                                {insight.rep.name}
                              </span>
                              <span className="text-xs text-gray-500">•</span>
                              <span className="text-xs text-gray-500">
                                {insight.company}
                              </span>
                            </div>
                            <h4 className="mb-2 font-medium text-gray-900">
                              {insight.title}
                            </h4>
                            <div className="text-xs text-gray-500">
                              {insight.callType} • {insight.time}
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
                        src={selectedInsight.rep.avatar}
                        alt={selectedInsight.rep.name}
                        className="h-12 w-12 rounded-full"
                      />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {selectedInsight.rep.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {selectedInsight.callType} with{" "}
                          {selectedInsight.company} • {selectedInsight.time}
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
                            AI Analysis
                          </h4>
                        </div>
                        <div className="space-y-4">
                          {selectedInsight.details.analysis.map((item, idx) => (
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
                            AI Recommendations
                          </h4>
                        </div>
                        <div className="space-y-2">
                          {selectedInsight.details.recommendations.map(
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
                          AI-Draft Message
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
