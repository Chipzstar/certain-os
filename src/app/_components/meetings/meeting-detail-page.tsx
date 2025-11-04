"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiBrainLine,
  RiMessage3Line,
  RiCheckLine,
  RiLightbulbLine,
  RiDownloadLine,
  RiMagicLine,
  RiPlayCircleLine,
  RiVolumeUpLine,
  RiArrowLeftLine,
  RiBuilding4Line,
  RiFlag2Line,
  RiEdit2Line,
} from "@remixicon/react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~/components/ui/tabs";
import type { RouterOutputs } from "~/trpc/react";
import { ScrollArea } from "~/components/ui/scroll-area";

type DatabaseMeeting = RouterOutputs["meetings"]["getMeetingById"];

interface MeetingDetailPageProps {
  meeting: DatabaseMeeting;
  onBack?: () => void;
}

interface TranscriptEntry {
  speaker: string;
  text: string;
  timestamp: number;
}

interface Attendee {
  email: string;
  name?: string;
  responseStatus: string;
}

export function MeetingDetailPage({ meeting, onBack }: MeetingDetailPageProps) {
  const router = useRouter();
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("assistant");

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.push("/meetings");
    }
  };

  // Parse transcript data
  const transcriptData: TranscriptEntry[] = meeting.transcriptData 
    ? (JSON.parse(meeting.transcriptData) as TranscriptEntry[])
    : [];

  // Parse AI action items
  const actionItems: string[] = meeting.aiActionItems && meeting.aiActionItems.length > 0
    ? meeting.aiActionItems
    : [];

  // Parse attendees
  const attendees: Attendee[] = meeting.attendees ?? [];

  // Calculate duration
  const duration = Math.round(
    (new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()) / 60000
  );

  // Build context for the AI workflow dialog
  const workflowContext: WorkflowContext = {
    currentState: `${meeting.meetingType ?? 'Meeting'}: ${meeting.title}. Duration: ${duration} minutes. Sentiment: ${meeting.sentiment ?? 'Unknown'}`,
    historicalPerformance: [
      { metric: "Meeting Type:", value: meeting.meetingType ?? "General" },
      { metric: "Status:", value: meeting.status },
      { metric: "Sentiment:", value: meeting.sentiment ?? "Unknown" },
      { metric: "Action Items:", value: `${actionItems.length}` }
    ],
    executionSteps: actionItems.slice(0, 4),
    workflowSummary: `Execute coaching workflow based on meeting insights from ${meeting.title}.`
  };

  // Determine meeting topics based on meeting type and content
  const topics = [
    { label: "General Meeting", icon: "📝" as const },
    ...(actionItems.some(item => item.toLowerCase().includes("follow")) 
      ? [{ label: "Follow-up Email", icon: "✍️" as const }] 
      : [])
  ];

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={`Meeting Insights: ${meeting.title}`}
        workflowDescription="AI-powered meeting analysis and coaching recommendations"
        context={workflowContext}
      />

      <div className="h-full bg-white">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
              >
                <RiArrowLeftLine className="size-7" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {meeting.title}
                </h1>
                <p className="text-sm text-gray-500">
                  {new Date(meeting.startTime).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                  {" • "}
                  {new Date(meeting.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {" - "}
                  {new Date(meeting.endTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <RiEdit2Line className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <RiDownloadLine className="h-4 w-4" />
              </Button>
              <Button size="sm" className="bg-black text-white hover:bg-gray-800">
                <RiMagicLine className="mr-2 h-4 w-4" />
                Bookmark
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
          {/* Left Column - Content (2/3 width) */}
          <div className="lg:col-span-2 border-r border-gray-200">
            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="border-b border-gray-200 px-6">
                <TabsList className="bg-transparent p-0 h-auto border-0 rounded-none w-full justify-start gap-6">
                  <TabsTrigger 
                    value="assistant"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-3 font-medium"
                  >
                    <RiBrainLine className="mr-2 h-4 w-4" />
                    AI Assistant
                  </TabsTrigger>
                  <TabsTrigger 
                    value="coach"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-3 font-medium"
                  >
                    <RiLightbulbLine className="mr-2 h-4 w-4" />
                    AI Coach
                  </TabsTrigger>
                  <TabsTrigger 
                    value="comments"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-3 font-medium"
                  >
                    <RiMessage3Line className="mr-2 h-4 w-4" />
                    Comments
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* AI Assistant Tab */}
              <TabsContent value="assistant" className="mt-0">
                <ScrollArea className="h-[calc(100vh-200px)]">
                  <div className="px-6 py-6 space-y-8">
                    {/* Topics */}
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-3">Topics:</p>
                      <div className="flex flex-wrap gap-2">
                        {topics.map((topic, idx) => (
                          <Badge 
                            key={idx} 
                            variant="secondary" 
                            className="bg-gray-100 text-gray-700 hover:bg-gray-200 border-0 px-3 py-1.5 rounded-full text-sm font-normal"
                          >
                            <span className="mr-1.5 text-base">{topic.icon}</span>
                            {topic.label}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* AI Assistant Automation Info Card */}
                    <div className="bg-amber-50/80 border border-amber-200/60 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 flex-shrink-0">
                          <RiBrainLine className="h-5 w-5 text-amber-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-amber-900">
                              AI Assistant (Automation)
                            </p>
                            <span className="text-xs text-amber-700/80">
                              {new Date(meeting.startTime).toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "short"
                              })}
                            </span>
                            <Badge 
                              variant="secondary" 
                              className="bg-amber-100/50 text-amber-900 border-0 px-2 py-0.5 rounded-full text-xs font-normal"
                            >
                              📝 {meeting.meetingType ? meeting.meetingType.charAt(0).toUpperCase() + meeting.meetingType.slice(1) : "General Meeting"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Meeting Objectives */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <RiFlag2Line className="h-5 w-5 text-gray-700" />
                        <h2 className="text-base font-semibold text-gray-900">
                          Meeting Objectives
                        </h2>
                      </div>
                      <ul className="space-y-3 pl-1">
                        <li className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                          <span className="text-sm text-gray-700 leading-relaxed">
                            Demonstrate {meeting.account?.name ?? "the product"}&apos;s features and capabilities, including AI-powered meeting assistance, sales coaching, and analytics.
                          </span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                          <span className="text-sm text-gray-700 leading-relaxed">
                            Show how to get started and integrate with existing tools (Google Meet, Microsoft Teams, Zoom, calendars, CRM).
                          </span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                          <span className="text-sm text-gray-700 leading-relaxed">
                            Highlight customization options and automation features.
                          </span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                          <span className="text-sm text-gray-700 leading-relaxed">
                            Present AI coaching, summary building, and insights dashboard functionalities.
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* Discussion Highlights */}
                    {meeting.aiSummary && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <RiFlag2Line className="h-5 w-5 text-gray-700" />
                          <h2 className="text-base font-semibold text-gray-900">
                            Discussion Highlights
                          </h2>
                        </div>
                        <ul className="space-y-3 pl-1">
                          {meeting.aiSummary.split('\n').filter(line => line.trim()).length > 0 ? (
                            meeting.aiSummary.split('\n').filter(line => line.trim()).map((highlight, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                                <span className="text-sm text-gray-700 leading-relaxed">{highlight}</span>
                              </li>
                            ))
                          ) : (
                            <li className="flex items-start gap-3">
                              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                              <span className="text-sm text-gray-700 leading-relaxed">{meeting.aiSummary}</span>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Key Decisions */}
                    {actionItems.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <RiFlag2Line className="h-5 w-5 text-gray-700" />
                          <h2 className="text-base font-semibold text-gray-900">
                            Key Decisions
                          </h2>
                        </div>
                        <ul className="space-y-3 pl-1">
                          {actionItems.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 flex-shrink-0">
                                <RiCheckLine className="h-3 w-3 text-green-600" />
                              </div>
                              <span className="text-sm text-gray-700 leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* AI Coach Tab */}
              <TabsContent value="coach" className="mt-0">
                <ScrollArea className="h-[calc(100vh-200px)]">
                  <div className="p-6 space-y-6">
                    {/* Coaching Insights */}
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <RiLightbulbLine className="h-5 w-5 text-amber-600" />
                        <h2 className="text-base font-semibold text-gray-900">
                          AI Coaching Insights
                        </h2>
                      </div>
                      
                      {/* What Went Well */}
                      <div className="mb-6">
                        <h3 className="mb-3 text-sm font-medium text-gray-900">
                          What Went Well
                        </h3>
                        <ul className="space-y-2">
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                            <span className="text-sm text-gray-700">
                              Strong rapport building and active listening throughout the conversation
                            </span>
                          </li>
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                            <span className="text-sm text-gray-700">
                              Clear articulation of value proposition with relevant examples
                            </span>
                          </li>
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                            <span className="text-sm text-gray-700">
                              Effective use of discovery questions to uncover needs
                            </span>
                          </li>
                        </ul>
                      </div>

                      {/* Areas for Improvement */}
                      <div>
                        <h3 className="mb-3 text-sm font-medium text-gray-900">
                          Areas for Improvement
                        </h3>
                        <ul className="space-y-2">
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                            <span className="text-sm text-gray-700">
                              Consider deeper exploration of budget constraints and decision-making process
                            </span>
                          </li>
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                            <span className="text-sm text-gray-700">
                              Opportunity to uncover additional stakeholders and their priorities
                            </span>
                          </li>
                          <li className="flex items-start gap-3">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                            <span className="text-sm text-gray-700">
                              Could have established more concrete next steps and timeline commitments
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Comments Tab */}
              <TabsContent value="comments" className="mt-0">
                <ScrollArea className="h-[calc(100vh-200px)]">
                  <div className="p-6">
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <RiMessage3Line className="h-12 w-12 text-gray-300 mb-3" />
                      <p className="text-sm text-gray-500">No comments yet</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Add a comment to start the conversation
                      </p>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Recording & About/Transcript (1/3 width) */}
          <div className="lg:col-span-1 bg-white">
            <div className="sticky top-0">
              {/* Recording Player */}
              {meeting.hasRecording ? (
                <div className="aspect-video bg-gray-900 flex items-center justify-center">
                  <div className="text-center">
                    <RiPlayCircleLine className="mx-auto h-12 w-12 text-white/80 mb-2" />
                    <p className="text-sm text-white/60">Recording Available</p>
                    <p className="text-xs text-white/40 mt-1">{duration} minutes</p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <RiVolumeUpLine className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">No Recording</p>
                  </div>
                </div>
              )}

              {/* About/Transcript Tabs */}
              <Tabs defaultValue="about" className="w-full">
                <TabsList className="w-full grid grid-cols-2 rounded-none border-b bg-white">
                  <TabsTrigger value="about" className="rounded-none">About</TabsTrigger>
                  <TabsTrigger value="transcript" className="rounded-none">Transcript</TabsTrigger>
                </TabsList>

                {/* About Tab */}
                <TabsContent value="about" className="p-4 mt-0">
                  <ScrollArea className="h-[calc(100vh-400px)]">
                    <div className="space-y-4">
                      {/* General Info */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                          General
                        </h3>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">
                              {meeting.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(meeting.startTime).toLocaleDateString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                month: "short",
                                day: "numeric",
                              })} - {new Date(meeting.endTime).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Participants */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                          Participants
                        </h3>
                        <div className="space-y-3">
                          {/* Host */}
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={meeting.bdr?.image ?? `https://ui-avatars.com/api/?name=${meeting.bdr?.name}`}
                              alt={meeting.bdr?.name ?? "Host"}
                              className="h-10 w-10 rounded-full"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {meeting.bdr?.name}
                              </p>
                              <p className="text-xs text-gray-500">Host</p>
                            </div>
                            <Badge variant="success" className="ml-auto text-xs">
                              100%
                            </Badge>
                          </div>

                          {/* Attendees */}
                          {attendees.slice(0, 4).map((attendee, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={`https://ui-avatars.com/api/?name=${attendee.name ?? attendee.email}`}
                                alt={attendee.name ?? attendee.email}
                                className="h-10 w-10 rounded-full"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {attendee.name ?? attendee.email}
                                </p>
                                <p className="text-xs text-gray-500 capitalize">
                                  {attendee.responseStatus}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Associated Account */}
                      {meeting.accountId && meeting.account && (
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Associated Account
                          </h3>
                          <button className="flex w-full items-center gap-3 rounded-lg bg-gray-50 p-3 text-left hover:bg-gray-100 transition-colors">
                            <RiBuilding4Line className="h-5 w-5 text-gray-600" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {meeting.account.name}
                              </p>
                              {meeting.account.industry && (
                                <p className="text-xs text-gray-500">
                                  {meeting.account.industry}
                                </p>
                              )}
                            </div>
                          </button>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Transcript Tab */}
                <TabsContent value="transcript" className="p-4 mt-0">
                  <ScrollArea className="h-[calc(100vh-400px)]">
                    {transcriptData.length > 0 ? (
                      <div className="space-y-4">
                        {transcriptData.map((entry, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-gray-900">
                                {entry.speaker}
                              </span>
                              <span className="text-xs text-gray-400">
                                {Math.floor(entry.timestamp / 60)}:
                                {String(entry.timestamp % 60).padStart(2, "0")}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                              {entry.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center py-12">
                        <p className="text-sm text-gray-500">
                          No transcript available
                        </p>
                      </div>
                    )}
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

