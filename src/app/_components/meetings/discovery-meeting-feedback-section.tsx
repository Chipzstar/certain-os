"use client";

import { useState } from "react";
import {
  RiBrainLine,
  RiMessage3Line,
  RiCheckLine,
  RiLightbulbLine,
  RiMailLine,
  RiDownloadLine,
  RiMagicLine,
  RiPlayCircleLine,
  RiVolumeUpLine,
  RiCalendarLine,
  RiPhoneLine,
  RiTimeLine,
  RiArrowLeftLine,
  RiBuilding4Line,
  RiUserLine,
  RiStarLine,
  RiFlag2Line,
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
import { api } from "~/trpc/react";
import { type RouterOutputs } from "~/trpc/react";
import { ScrollArea } from "~/components/ui/scroll-area";

type DatabaseMeeting = RouterOutputs["meetings"]["getMeetings"][number];

interface DiscoveryMeetingFeedbackSectionProps {
  initialMeetings: DatabaseMeeting[];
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


export function DiscoveryMeetingFeedbackSection({ initialMeetings }: DiscoveryMeetingFeedbackSectionProps) {
  const [selectedMeeting, setSelectedMeeting] = useState<DatabaseMeeting | null>(null);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [showMeetingList, setShowMeetingList] = useState(true);

  const { data: meetings } = api.meetings.getMeetings.useQuery(
    {
      status: "completed",
      meetingType: "discovery",
      limit: 10,
      offset: 0,
    },
    {
      initialData: initialMeetings,
    }
  );

  // Parse transcript data
  const transcriptData: TranscriptEntry[] = selectedMeeting?.transcriptData 
    ? (JSON.parse(selectedMeeting.transcriptData) as TranscriptEntry[])
    : [];

  // Parse AI action items
  const actionItems: string[] = selectedMeeting?.aiActionItems
    ? (typeof selectedMeeting.aiActionItems === 'string' 
        ? JSON.parse(selectedMeeting.aiActionItems) as string[]
        : [])
    : [];

  // Build context for the AI workflow dialog
  const workflowContext: WorkflowContext | undefined = selectedMeeting ? {
    currentState: `Discovery Meeting: ${selectedMeeting.title}. Duration: ${Math.round((new Date(selectedMeeting.endTime).getTime() - new Date(selectedMeeting.startTime).getTime()) / 60000)} minutes. Sentiment: ${selectedMeeting.sentiment ?? 'Unknown'}`,
    historicalPerformance: [
      { metric: "Meeting Type:", value: selectedMeeting.meetingType ?? "Discovery" },
      { metric: "Status:", value: selectedMeeting.status },
      { metric: "Sentiment:", value: selectedMeeting.sentiment ?? "Unknown" },
      { metric: "Action Items:", value: `${actionItems.length}` }
    ],
    executionSteps: actionItems.slice(0, 4),
    workflowSummary: `Execute coaching workflow based on meeting insights from ${selectedMeeting.title}.`
  } : undefined;

  // Show meeting list if no meeting selected
  if (!selectedMeeting || showMeetingList) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiMessage3Line className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Discovery Meeting Insights
            </h2>
          </div>
          <Button variant="outline" size="sm">
            <RiBrainLine className="mr-2 h-4 w-4" />
            Analysis
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {meetings.length > 0 ? (
            meetings.map((meeting) => {
              const duration = Math.round(
                (new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()) / 60000
              );
              const accountMatch = /with (.+)/i.exec(meeting.title);
              const company = accountMatch ? accountMatch[1] : "Unknown Account";

              return (
                <div
                  key={meeting.id}
                  className="cursor-pointer rounded-lg border border-gray-200 p-4 transition-all hover:border-indigo-300 hover:shadow-md"
                  onClick={() => {
                    setSelectedMeeting(meeting);
                    setShowMeetingList(false);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meeting.bdr?.image ?? `https://ui-avatars.com/api/?name=${meeting.bdr?.name}`}
                        alt={meeting.bdr?.name ?? "Rep"}
                        className="h-10 w-10 rounded-full"
                      />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {meeting.title}
                        </div>
                        <div className="text-xs text-gray-500">
                          {meeting.bdr?.name} • {company} • {duration} min
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        meeting.sentiment === "positive"
                          ? "success"
                          : meeting.sentiment === "negative"
                            ? "error"
                            : "warning"
                      }
                    >
                      {meeting.sentiment ?? "Neutral"}
                    </Badge>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {new Date(meeting.startTime).toLocaleDateString()} at{" "}
                    {new Date(meeting.startTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  {meeting.aiSummary && (
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                      {meeting.aiSummary}
                    </p>
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-gray-500">
              No discovery meetings available
            </div>
          )}
        </div>
      </div>
    );
  }

  // Parse attendees
  const attendees: Attendee[] = selectedMeeting.attendees 
    ? (typeof selectedMeeting.attendees === 'string' 
        ? JSON.parse(selectedMeeting.attendees) as Attendee[]
        : [])
    : [];

  // Calculate duration
  const duration = Math.round(
    (new Date(selectedMeeting.endTime).getTime() - new Date(selectedMeeting.startTime).getTime()) / 60000
  );

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={`Meeting Insights: ${selectedMeeting.title}`}
        workflowDescription="AI-powered meeting analysis and coaching recommendations"
        context={workflowContext}
      />

      <div className="h-full">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMeetingList(true)}
          >
            <RiArrowLeftLine className="mr-2 h-4 w-4" />
            Back to Meetings
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <RiDownloadLine className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button 
              size="sm"
              onClick={() => setWorkflowDialogOpen(true)}
            >
              <RiMagicLine className="mr-2 h-4 w-4" />
              AI Actions
            </Button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Column - AI Insights & Coaching (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Meeting Header */}
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    {selectedMeeting.title}
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(selectedMeeting.startTime).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                    {" • "}
                    {new Date(selectedMeeting.startTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" - "}
                    {new Date(selectedMeeting.endTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <Badge
                  variant={
                    selectedMeeting.sentiment === "positive"
                      ? "success"
                      : selectedMeeting.sentiment === "negative"
                        ? "error"
                        : "warning"
                  }
                  className="text-sm"
                >
                  {selectedMeeting.sentiment ?? "Neutral"}
                </Badge>
              </div>

              {/* Meeting Meta Info */}
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <RiTimeLine className="h-4 w-4" />
                  <span>{duration} minutes</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <RiUserLine className="h-4 w-4" />
                  <span>{attendees.length} participants</span>
                </div>
                {selectedMeeting.hasRecording && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <RiPlayCircleLine className="h-4 w-4" />
                    <span>Recording Available</span>
                  </div>
                )}
              </div>
            </div>

            {/* Meeting Objectives */}
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <RiFlag2Line className="h-5 w-5 text-indigo-600" />
                <h2 className="text-base font-semibold text-gray-900">
                  Meeting Objectives
                </h2>
              </div>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-600"></span>
                  <span className="text-sm text-gray-700">
                    Understand prospect&apos;s current challenges and pain points
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-600"></span>
                  <span className="text-sm text-gray-700">
                    Qualify budget and timeline for decision-making
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-600"></span>
                  <span className="text-sm text-gray-700">
                    Identify key stakeholders and decision criteria
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-600"></span>
                  <span className="text-sm text-gray-700">
                    Establish clear next steps and timeline
                  </span>
                </li>
              </ul>
            </div>

            {/* Discussion Highlights */}
            {selectedMeeting.aiSummary && (
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4 flex items-center gap-2">
                  <RiBrainLine className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Discussion Highlights
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-gray-700">
                  {selectedMeeting.aiSummary}
                </p>
              </div>
            )}

            {/* Key Decisions & Action Items */}
            {actionItems.length > 0 && (
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4 flex items-center gap-2">
                  <RiCheckLine className="h-5 w-5 text-green-600" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Key Decisions & Action Items
                  </h2>
                </div>
                <ul className="space-y-3">
                  {actionItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
                        <RiCheckLine className="h-3 w-3 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Coaching Insights */}
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <RiLightbulbLine className="h-5 w-5 text-amber-600" />
                <h2 className="text-base font-semibold text-gray-900">
                  AI Coaching Insights
                </h2>
              </div>
              
              {/* What Went Well */}
              <div className="mb-4">
                <h3 className="mb-2 text-sm font-medium text-gray-900">
                  What Went Well
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                    <span className="text-sm text-gray-700">
                      Strong rapport building and active listening
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                    <span className="text-sm text-gray-700">
                      Clear articulation of value proposition
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-600"></span>
                    <span className="text-sm text-gray-700">
                      Effective use of discovery questions
                    </span>
                  </li>
                </ul>
              </div>

              {/* Areas for Improvement */}
              <div>
                <h3 className="mb-2 text-sm font-medium text-gray-900">
                  Areas for Improvement
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                    <span className="text-sm text-gray-700">
                      Consider deeper exploration of budget constraints
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-orange-600"></span>
                    <span className="text-sm text-gray-700">
                      Opportunity to uncover additional stakeholders
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Recording & Transcript (1/3 width) */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 rounded-lg border border-gray-200 bg-white overflow-hidden">
              {/* Recording Player Placeholder */}
              {selectedMeeting.hasRecording ? (
                <div className="aspect-video bg-gray-900 flex items-center justify-center">
                  <div className="text-center">
                    <RiPlayCircleLine className="mx-auto h-12 w-12 text-white/80 mb-2" />
                    <p className="text-sm text-white/60">Recording Available</p>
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

              {/* Tabs for About, Transcript, Touchpoints */}
              <Tabs defaultValue="about" className="w-full">
                <TabsList className="w-full grid grid-cols-3 rounded-none border-b">
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger value="touchpoints">Touchpoints</TabsTrigger>
                </TabsList>

                {/* About Tab */}
                <TabsContent value="about" className="p-4">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-2">
                          General
                        </h3>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-gray-500">Meeting Type</p>
                            <p className="text-sm font-medium text-gray-900">
                              {selectedMeeting.meetingType ?? "Discovery"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <p className="text-sm font-medium text-gray-900 capitalize">
                              {selectedMeeting.status}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="text-sm font-medium text-gray-900">
                              {duration} minutes
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-2">
                          Participants
                        </h3>
                        <div className="space-y-2">
                          {/* Host */}
                          <div className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={selectedMeeting.bdr?.image ?? `https://ui-avatars.com/api/?name=${selectedMeeting.bdr?.name}`}
                              alt={selectedMeeting.bdr?.name ?? "Host"}
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {selectedMeeting.bdr?.name}
                              </p>
                              <p className="text-xs text-gray-500">Host</p>
                            </div>
                          </div>

                          {/* Attendees */}
                          {attendees.slice(0, 3).map((attendee, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={`https://ui-avatars.com/api/?name=${attendee.name ?? attendee.email}`}
                                alt={attendee.name ?? attendee.email}
                                className="h-8 w-8 rounded-full"
                              />
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {attendee.name ?? attendee.email}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {attendee.responseStatus}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {selectedMeeting.accountId && (
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900 mb-2">
                            Associated Account
                          </h3>
                          <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3">
                            <RiBuilding4Line className="h-4 w-4 text-gray-600" />
                            <span className="text-sm text-gray-900">
                              View Account Details
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Transcript Tab */}
                <TabsContent value="transcript" className="p-4">
                  <ScrollArea className="h-[400px]">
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
                            <p className="text-sm text-gray-700">{entry.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <p className="text-sm text-gray-500">
                          No transcript available
                        </p>
                      </div>
                    )}
                  </ScrollArea>
                </TabsContent>

                {/* Touchpoints Tab */}
                <TabsContent value="touchpoints" className="p-4">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      <div className="rounded-lg border border-gray-200 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <RiMailLine className="h-4 w-4 text-indigo-600" />
                          <span className="text-sm font-medium text-gray-900">
                            Email Sent
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Follow-up email sent 2 days ago
                        </p>
                      </div>

                      <div className="rounded-lg border border-gray-200 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <RiPhoneLine className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium text-gray-900">
                            Phone Call
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Outbound call - Connected, 12 min
                        </p>
                      </div>

                      <div className="rounded-lg border border-gray-200 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <RiCalendarLine className="h-4 w-4 text-purple-600" />
                          <span className="text-sm font-medium text-gray-900">
                            Meeting Scheduled
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Demo scheduled for next week
                        </p>
                      </div>

                      <div className="mt-4 text-center">
                        <Button variant="outline" size="sm" className="w-full">
                          <RiStarLine className="mr-2 h-4 w-4" />
                          View All Touchpoints
                        </Button>
                      </div>
                    </div>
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

