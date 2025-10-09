"use client";

import { useState } from "react";
import {
  RiBrainLine,
  RiMessage3Line,
  RiCheckLine,
  RiAlertLine,
  RiLightbulbLine,
  RiUserAddLine,
  RiBellLine,
  RiMailLine,
  RiDownloadLine,
  RiMagicLine,
} from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

interface FeedbackDetail {
  score: number;
  scoreLabel: string;
  metrics: {
    talkTime: string;
    questions: number;
    interruptions: number;
    sentiment: string;
  };
  whatWentWell: string[];
  areasForImprovement: string[];
  coachingSuggestions: string[];
}

interface Feedback {
  rep: {
    name: string;
    avatar: string;
  };
  company: string;
  meetingType: string;
  time: string;
  duration: string;
  feedback: string;
  priority: "best-practice" | "high-priority" | "needs-work";
  details: FeedbackDetail;
}

const feedbackData: Feedback[] = [
  {
    rep: {
      name: "Sarah Johnson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg",
    },
    company: "Acme Corp",
    meetingType: "Discovery",
    time: "Yesterday",
    duration: "45 min",
    feedback: "Strong qualification & clear next steps",
    priority: "best-practice",
    details: {
      score: 8.5,
      scoreLabel: "Best Practice",
      metrics: {
        talkTime: "42%",
        questions: 12,
        interruptions: 2,
        sentiment: "Positive",
      },
      whatWentWell: [
        "Excellent rapport building with prospect",
        "Asked comprehensive discovery questions",
        "Clear next steps and timeline established",
        "Budget qualification handled professionally",
      ],
      areasForImprovement: [
        "Could have explored pain points deeper",
        "Missed opportunity to discuss competition",
      ],
      coachingSuggestions: [
        "Continue using open-ended questions",
        "Maintain current talk-listen ratio",
        "Keep establishing clear next steps",
      ],
    },
  },
  {
    rep: {
      name: "Mike Chen",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    },
    company: "TechFlow Inc",
    meetingType: "Discovery",
    time: "2 days ago",
    duration: "32 min",
    feedback: "Missed key qualification questions",
    priority: "needs-work",
    details: {
      score: 6.2,
      scoreLabel: "Needs Work",
      metrics: {
        talkTime: "68%",
        questions: 4,
        interruptions: 8,
        sentiment: "Neutral",
      },
      whatWentWell: [
        "Good rapport building with prospect",
        "Product demo was relevant and engaging",
        "Prospect showed high engagement",
      ],
      areasForImprovement: [
        "Talked 68% of the time (too high)",
        "Only asked 4 discovery questions",
        "No budget or timeline discussion",
      ],
      coachingSuggestions: [
        "Practice active listening techniques",
        "Use discovery question framework",
        "Always qualify budget and timeline",
        "End calls with clear next steps",
      ],
    },
  },
  {
    rep: {
      name: "Alex Rivera",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg",
    },
    company: "DataCore Systems",
    meetingType: "Discovery",
    time: "3 days ago",
    duration: "38 min",
    feedback: "Good rapport, needs better discovery",
    priority: "needs-work",
    details: {
      score: 7.1,
      scoreLabel: "Needs Work",
      metrics: {
        talkTime: "55%",
        questions: 7,
        interruptions: 5,
        sentiment: "Positive",
      },
      whatWentWell: [
        "Strong rapport and connection established",
        "Good listening during pain point discussion",
        "Effective use of storytelling",
      ],
      areasForImprovement: [
        "Discovery questions lacked depth",
        "Failed to uncover decision-making process",
        "Timeline was not clearly established",
      ],
      coachingSuggestions: [
        "Use BANT framework for qualification",
        "Ask follow-up questions to go deeper",
        "Always establish clear timeline commitments",
        "Document decision criteria and stakeholders",
      ],
    },
  },
];

export function DiscoveryMeetingFeedbackSection() {
  const [selectedPeriod, setSelectedPeriod] = useState("last-7-days");
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(
    null,
  );
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);

  // Build context for the AI workflow dialog based on selected feedback
  const workflowContext: WorkflowContext | undefined = selectedFeedback ? {
    currentState: `Discovery Meeting Feedback - ${selectedFeedback.rep.name} with ${selectedFeedback.company}: ${selectedFeedback.feedback}. Score: ${selectedFeedback.details.score}/10. Talk time: ${selectedFeedback.details.metrics.talkTime}, Questions: ${selectedFeedback.details.metrics.questions}, Sentiment: ${selectedFeedback.details.metrics.sentiment}.`,
    historicalPerformance: [
      { metric: "Overall Score:", value: `${selectedFeedback.details.score}/10` },
      { metric: "Talk Time Ratio:", value: selectedFeedback.details.metrics.talkTime },
      { metric: "Questions Asked:", value: `${selectedFeedback.details.metrics.questions}` },
      { metric: "Performance:", value: selectedFeedback.details.scoreLabel }
    ],
    executionSteps: selectedFeedback.details.coachingSuggestions.slice(0, 4),
    workflowSummary: selectedFeedback.priority === "best-practice"
      ? `Document this as a best practice example. Share techniques with team for ${selectedFeedback.meetingType.toLowerCase()} excellence.`
      : `Execute coaching workflow to improve ${selectedFeedback.rep.name}'s ${selectedFeedback.meetingType.toLowerCase()} performance. Focus on: ${selectedFeedback.details.areasForImprovement[0]}`
  } : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={selectedFeedback ? `Coaching Plan: ${selectedFeedback.rep.name}` : "Discovery Meeting Coaching"}
        workflowDescription={selectedFeedback?.feedback ?? "AI-powered coaching recommendations"}
        context={workflowContext}
      />
      <section className="mb-8">
        <CustomCard>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiMessage3Line className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Discovery Meeting Feedback
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <RiBrainLine className="mr-2 h-4 w-4" />
              AI Analysis
            </Button>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Last 7 days" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last-7-days">Last 7 days</SelectItem>
                <SelectItem value="last-30-days">Last 30 days</SelectItem>
                <SelectItem value="last-90-days">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Feedback List */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
              Recent Feedback
            </h3>
            <div className="space-y-4">
              {feedbackData.map((feedback, index) => (
                <div
                  key={index}
                  className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-indigo-300 hover:shadow-sm ${
                    selectedFeedback === feedback
                      ? "border-indigo-500 bg-indigo-50/50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedFeedback(feedback)}
                >
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={feedback.rep.avatar}
                        alt={feedback.rep.name}
                        className="h-10 w-10 rounded-full"
                      />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {feedback.rep.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {feedback.company} • {feedback.meetingType}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        feedback.priority === "best-practice"
                          ? "success"
                          : "error"
                      }
                    >
                      {feedback.priority === "best-practice"
                        ? "Best Practice"
                        : "High Priority"}
                    </Badge>
                  </div>
                  <div className="mb-2 text-xs text-gray-500">
                    {feedback.time} • {feedback.duration}
                  </div>
                  <p className="text-sm text-gray-700">{feedback.feedback}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Feedback Detail Panel */}
          <div>
            {selectedFeedback ? (
              <div className="flex max-h-[700px] flex-col rounded-lg border border-gray-200 bg-white">
                <div className="flex-shrink-0 border-b border-gray-200 bg-white p-6">
                  <div className="mb-4 flex items-start gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedFeedback.rep.avatar}
                      alt={selectedFeedback.rep.name}
                      className="h-12 w-12 rounded-full"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {selectedFeedback.rep.name} •{" "}
                        {selectedFeedback.company}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {selectedFeedback.meetingType} Call •{" "}
                        {selectedFeedback.time} • {selectedFeedback.duration}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-gray-900">
                      {selectedFeedback.details.score}/10
                    </span>
                    <Badge
                      variant={
                        selectedFeedback.priority === "best-practice"
                          ? "success"
                          : selectedFeedback.priority === "needs-work"
                            ? "warning"
                            : "error"
                      }
                    >
                      {selectedFeedback.details.scoreLabel}
                    </Badge>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  <div className="space-y-6">
                  {/* Key Metrics */}
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <RiBrainLine className="h-4 w-4 text-indigo-600" />
                      <h4 className="text-sm font-semibold text-gray-900">
                        Key Metrics
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className='rounded-lg bg-gray-50 p-3'>
                        <p className="text-xs text-gray-500">Talk Time</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {selectedFeedback.details.metrics.talkTime}
                        </p>
                      </div>
                      <div className='rounded-lg bg-gray-50 p-3'>
                        <p className="text-xs text-gray-500">Questions</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {selectedFeedback.details.metrics.questions}
                        </p>
                      </div>
                      <div className='rounded-lg bg-gray-50 p-3'>
                        <p className="text-xs text-gray-500">Interruptions</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {selectedFeedback.details.metrics.interruptions}
                        </p>
                      </div>
                      <div className='rounded-lg bg-gray-50 p-3'>
                        <p className="text-xs text-gray-500">Sentiment</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {selectedFeedback.details.metrics.sentiment}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* What Went Well */}
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <RiCheckLine className="h-4 w-4 text-green-600" />
                      <h4 className="text-sm font-semibold text-gray-900">
                        What Went Well
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedFeedback.details.whatWentWell.map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                            <span className="text-sm text-gray-700">
                              {item}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>

                  {/* Areas for Improvement */}
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <RiAlertLine className="h-4 w-4 text-orange-600" />
                      <h4 className="text-sm font-semibold text-gray-900">
                        Areas for Improvement
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedFeedback.details.areasForImprovement.map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                            <span className="text-sm text-gray-700">
                              {item}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>

                    {/* AI Coaching Suggestions */}
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <RiLightbulbLine className="h-4 w-4 text-indigo-600" />
                        <h4 className="text-sm font-semibold text-gray-900">
                          AI Coaching Suggestions
                        </h4>
                      </div>
                      <div className="space-y-2">
                        {selectedFeedback.details.coachingSuggestions.map(
                          (suggestion, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg bg-indigo-50 p-3 text-sm text-gray-700"
                            >
                              {suggestion}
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
                      <Button variant="outline" className="w-full">
                        <RiUserAddLine className="mr-2 h-4 w-4" />
                        Assign to Rep
                      </Button>
                      <Button variant="outline" className="w-full">
                        <RiBellLine className="mr-2 h-4 w-4" />
                        Notify Manager
                      </Button>
                      <Button variant="outline" className="w-full">
                        <RiMailLine className="mr-2 h-4 w-4" />
                        AI-Draft Follow-Up
                      </Button>
                      <Button variant="outline" className="w-full">
                        <RiDownloadLine className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                <div className="text-center">
                  <RiMessage3Line className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                  <p className="text-sm text-gray-500">
                    Select a meeting to view AI feedback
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

