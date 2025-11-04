"use client";

import { useState } from "react";
import {
  RiBrainLine,
  RiMessage3Line,
  RiCheckLine,
  RiDownloadLine,
  RiMagicLine,
  RiPlayCircleLine,
  RiVolumeUpLine,
  RiArrowLeftLine,
  RiBuilding4Line,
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
      <div className="bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Discovery Meeting Insights
            </h2>
            <Button variant="outline" size="sm">
              <RiBrainLine className="mr-2 h-4 w-4" />
              Analysis
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-3">
            {meetings.length > 0 ? (
              meetings.map((meeting) => {
                const duration = Math.round(
                  (new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()) / 60000
                );
                const accountName = meeting.account?.name ?? "Unknown Account";

                return (
                  <div
                    key={meeting.id}
                    className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-indigo-400 hover:shadow-sm"
                    onClick={() => {
                      setSelectedMeeting(meeting);
                      setShowMeetingList(false);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={meeting.bdr?.image ?? `https://ui-avatars.com/api/?name=${meeting.bdr?.name}`}
                          alt={meeting.bdr?.name ?? "Rep"}
                          className="h-10 w-10 rounded-full flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 text-sm">
                            {meeting.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {meeting.bdr?.name} • {accountName} • {duration} min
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
                        className="ml-3 flex-shrink-0"
                      >
                        {meeting.sentiment ?? "Neutral"}
                      </Badge>
                    </div>
                    <div className="mt-2 text-xs text-gray-400">
                      {new Date(meeting.startTime).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })} at{" "}
                      {new Date(meeting.startTime).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    {meeting.aiSummary && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {meeting.aiSummary}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-gray-500">
                <RiMessage3Line className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <p className="text-sm">No discovery meetings available</p>
              </div>
            )}
          </div>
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

      <div className="h-full bg-white">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMeetingList(true)}
              >
                <RiArrowLeftLine className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {selectedMeeting.title}
                </h1>
                <p className="text-sm text-gray-500">
                  {new Date(selectedMeeting.startTime).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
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
            </div>
            <div className="flex items-center gap-2">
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
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-0 lg:grid-cols-3">
          {/* Left Column - AI Insights & Coaching (2/3 width) */}
          <div className="lg:col-span-2 border-r border-gray-200">
            <div className="p-6 space-y-6">

            {/* Topics */}
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Topics:</p>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                  📝 General Meeting
                </Badge>
                {actionItems.some(item => item.toLowerCase().includes("follow")) && (
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                    ✍️ Follow-up Email
                  </Badge>
                )}
              </div>
            </div>

            {/* Meeting Objectives */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <RiFlag2Line className="h-5 w-5 text-gray-700" />
                <h2 className="text-base font-semibold text-gray-900">
                  Meeting Objectives
                </h2>
              </div>
              <ul className="space-y-2">
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                  <span className="text-sm text-gray-700">
                    Understand prospect&apos;s current challenges and pain points
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                  <span className="text-sm text-gray-700">
                    Qualify budget and timeline for decision-making
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                  <span className="text-sm text-gray-700">
                    Identify key stakeholders and decision criteria
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                  <span className="text-sm text-gray-700">
                    Establish clear next steps and timeline
                  </span>
                </li>
              </ul>
            </div>

            {/* Discussion Highlights */}
            {selectedMeeting.aiSummary && (
              <div>
                <h2 className="mb-3 text-base font-semibold text-gray-900">
                  Discussion Highlights
                </h2>
                <ul className="space-y-3">
                  {selectedMeeting.aiSummary.split('\n').filter(line => line.trim()).map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-900"></span>
                      <span className="text-sm text-gray-700">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Key Decisions */}
            {actionItems.length > 0 && (
              <div>
                <h2 className="mb-3 text-base font-semibold text-gray-900">
                  Key Decisions
                </h2>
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
            </div>
          </div>

          {/* Right Column - Recording & Transcript (1/3 width) */}
          <div className="lg:col-span-1 bg-white">
            <div className="sticky top-0">
              {/* Recording Player Placeholder */}
              {selectedMeeting.hasRecording ? (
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

              {/* Tabs for About, Transcript */}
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
                              {selectedMeeting.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(selectedMeeting.startTime).toLocaleDateString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                month: "short",
                                day: "numeric",
                              })} - {new Date(selectedMeeting.endTime).toLocaleTimeString([], {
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
                              src={selectedMeeting.bdr?.image ?? `https://ui-avatars.com/api/?name=${selectedMeeting.bdr?.name}`}
                              alt={selectedMeeting.bdr?.name ?? "Host"}
                              className="h-10 w-10 rounded-full"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {selectedMeeting.bdr?.name}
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
                      {selectedMeeting.accountId && selectedMeeting.account && (
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Associated Account
                          </h3>
                          <button className="flex w-full items-center gap-3 rounded-lg bg-gray-50 p-3 text-left hover:bg-gray-100 transition-colors">
                            <RiBuilding4Line className="h-5 w-5 text-gray-600" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {selectedMeeting.account.name}
                              </p>
                              {selectedMeeting.account.industry && (
                                <p className="text-xs text-gray-500">
                                  {selectedMeeting.account.industry}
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

