"use client";

import {
  RiArrowLeftLine,
  RiTimeLine,
  RiMailLine,
  RiPhoneLine,
  RiCalendarLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiUserLine,
} from "@remixicon/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { format } from "date-fns";

interface ActivityData {
  calls: {
    total: number;
    completed: number;
    duration: number;
    recent: Array<{
      id: string;
      date: Date;
      duration: number;
      outcome: string;
      client: string;
      summary?: string;
      keyPoints?: string[];
    }>;
  };
  meetings: {
    total: number;
    completed: number;
    upcoming: number;
    recent: Array<{
      id: string;
      title: string;
      date: Date;
      duration: number;
      attendees: number;
      status: string;
      summary?: string;
      keyPoints?: string[];
      attendeesList?: string[];
    }>;
  };
  emails: {
    sent: number;
    received: number;
    responseRate: number;
    recent: Array<{
      id: string;
      subject: string;
      date: Date;
      type: "sent" | "received";
      status: "read" | "unread";
      summary?: string;
      recipient?: string;
    }>;
  };
}

interface MemberDetailsPageProps {
  member: {
    id: string;
    role: "bdr" | "bdm";
    userId: string;
    teamId: string;
    joinedAt: Date;
    name: string | null;
    email: string | null;
    image: string | null;
  };
  activity: ActivityData;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(index: number): string {
  const colors = [
    "bg-white text-gray-800 shadow-green-glow",
    "bg-white text-gray-800 shadow-blue-glow",
    "bg-white text-gray-800 shadow-purple-glow",
    "bg-white text-gray-800 shadow-yellow-glow",
    "bg-white text-gray-800 shadow-pink-glow",
    "bg-white text-gray-800 shadow-indigo-glow",
  ];

  const colorIndex = index % colors.length;
  return colors[colorIndex] ?? colors[0]!;
}

function getOutcomeColor(outcome: string): string {
  switch (outcome.toLowerCase()) {
    case "successful":
    case "completed":
      return "bg-green-100 text-green-800";
    case "no answer":
    case "voicemail":
      return "bg-yellow-100 text-yellow-800";
    case "busy":
    case "declined":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
    case "attended":
      return "bg-green-100 text-green-800";
    case "scheduled":
    case "upcoming":
      return "bg-blue-100 text-blue-800";
    case "cancelled":
    case "no-show":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}


type ActivityDetail = {
  type: "call" | "meeting" | "email";
  data: ActivityData["calls"]["recent"][0] | ActivityData["meetings"]["recent"][0] | ActivityData["emails"]["recent"][0];
};

export function MemberDetailsPage({ member, activity }: MemberDetailsPageProps) {
  const router = useRouter();
  const [selectedActivity, setSelectedActivity] = useState<ActivityDetail | null>(null);

  const handleBackClick = () => {
    router.push("/teams");
  };

  const memberIndex = 0; // This would be calculated based on member position in team
  const avatarColor = getAvatarColor(memberIndex);

  // Calculate KPIs
  const callSuccessRate = activity.calls.total > 0 
    ? Math.round((activity.calls.completed / activity.calls.total) * 100) 
    : 0;
  
  const meetingAttendanceRate = activity.meetings.total > 0 
    ? Math.round((activity.meetings.completed / activity.meetings.total) * 100) 
    : 0;

  const avgCallDuration = activity.calls.completed > 0 
    ? Math.round(activity.calls.duration / activity.calls.completed) 
    : 0;


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackClick}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <RiArrowLeftLine className="h-4 w-4" />
                Back to Teams
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg text-lg font-semibold ${avatarColor}`}
                >
                  {member.image ? (
                    <Image
                      src={member.image}
                      alt={member.name ?? "Member"}
                      className="h-12 w-12 rounded-lg object-cover"
                      width={48}
                      height={48}
                    />
                  ) : (
                    getInitials(member.name ?? "Unknown")
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{member.name ?? "Unknown Member"}</h1>
                  <p className="text-sm text-gray-600">{member.email ?? "No email"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Call Success Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{callSuccessRate}%</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <RiPhoneLine className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-sm">
                {callSuccessRate >= 70 ? (
                  <RiArrowUpLine className="mr-1 h-4 w-4 text-green-500" />
                ) : (
                  <RiArrowDownLine className="mr-1 h-4 w-4 text-red-500" />
                )}
                <span className={callSuccessRate >= 70 ? "text-green-600" : "text-red-600"}>
                  {callSuccessRate >= 70 ? "Above target" : "Below target"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Meeting Attendance</p>
                  <p className="text-2xl font-bold text-gray-900">{meetingAttendanceRate}%</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <RiCalendarLine className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-sm">
                {meetingAttendanceRate >= 80 ? (
                  <RiArrowUpLine className="mr-1 h-4 w-4 text-green-500" />
                ) : (
                  <RiArrowDownLine className="mr-1 h-4 w-4 text-red-500" />
                )}
                <span className={meetingAttendanceRate >= 80 ? "text-green-600" : "text-red-600"}>
                  {meetingAttendanceRate >= 80 ? "Excellent" : "Needs improvement"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Call Duration</p>
                  <p className="text-2xl font-bold text-gray-900">{avgCallDuration}m</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                  <RiTimeLine className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                {activity.calls.completed} calls completed
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Email Response Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{activity.emails.responseRate}%</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
                  <RiMailLine className="h-6 w-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                {activity.emails.sent} sent, {activity.emails.received} received
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Tabs */}
        <Tabs defaultValue="calls" className="space-y-6">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3">
            <TabsTrigger value="calls" className="flex items-center gap-2 text-xs sm:text-sm">
              <RiPhoneLine className="h-4 w-4" />
              <span className="hidden sm:inline">Calls</span>
              <span className="sm:hidden">Calls</span>
              <span className="ml-1">({activity.calls.recent.length})</span>
            </TabsTrigger>
            <TabsTrigger value="meetings" className="flex items-center gap-2 text-xs sm:text-sm">
              <RiCalendarLine className="h-4 w-4" />
              <span className="hidden sm:inline">Meetings</span>
              <span className="sm:hidden">Meetings</span>
              <span className="ml-1">({activity.meetings.recent.length})</span>
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-2 text-xs sm:text-sm">
              <RiMailLine className="h-4 w-4" />
              <span className="hidden sm:inline">Emails</span>
              <span className="sm:hidden">Emails</span>
              <span className="ml-1">({activity.emails.recent.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calls" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiPhoneLine className="h-5 w-5" />
                  Recent Calls
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activity.calls.recent.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <RiPhoneLine className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                    <p>No recent calls found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activity.calls.recent.map((call) => (
                      <div
                        key={call.id}
                        onClick={() => setSelectedActivity({ type: "call", data: call })}
                        className="group cursor-pointer rounded-lg border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-sm"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-50">
                            <RiPhoneLine className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-start justify-between gap-2">
                              <h4 className="font-medium text-gray-900">{call.client}</h4>
                              <Badge className={getOutcomeColor(call.outcome)}>
                                {call.outcome}
                              </Badge>
                            </div>
                            {call.summary && (
                              <p className="mb-2 line-clamp-2 text-sm text-gray-600">
                                {call.summary}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <RiTimeLine className="h-3 w-3" />
                                {format(call.date, "MMM d, yyyy 'at' h:mm a")}
                              </div>
                              <div className="flex items-center gap-1">
                                <RiPhoneLine className="h-3 w-3" />
                                {call.duration}m
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="meetings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiCalendarLine className="h-5 w-5" />
                  Recent Meetings
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activity.meetings.recent.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <RiCalendarLine className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                    <p>No recent meetings found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activity.meetings.recent.map((meeting) => (
                      <div
                        key={meeting.id}
                        onClick={() => setSelectedActivity({ type: "meeting", data: meeting })}
                        className="group cursor-pointer rounded-lg border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-sm"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-green-50">
                            <RiCalendarLine className="h-5 w-5 text-green-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-start justify-between gap-2">
                              <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                              <Badge className={getStatusColor(meeting.status)}>
                                {meeting.status}
                              </Badge>
                            </div>
                            {meeting.summary && (
                              <p className="mb-2 line-clamp-2 text-sm text-gray-600">
                                {meeting.summary}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <RiTimeLine className="h-3 w-3" />
                                {format(meeting.date, "MMM d, yyyy 'at' h:mm a")}
                              </div>
                              <div className="flex items-center gap-1">
                                <RiUserLine className="h-3 w-3" />
                                {meeting.attendees} attendees
                              </div>
                              <div className="flex items-center gap-1">
                                <RiCalendarLine className="h-3 w-3" />
                                {meeting.duration}m
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="emails" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiMailLine className="h-5 w-5" />
                  Recent Emails
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activity.emails.recent.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <RiMailLine className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                    <p>No recent emails found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activity.emails.recent.map((email) => (
                      <div
                        key={email.id}
                        onClick={() => setSelectedActivity({ type: "email", data: email })}
                        className="group cursor-pointer rounded-lg border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-sm"
                      >
                        <div className="flex items-start gap-4">
                          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                            email.type === "sent" ? "bg-blue-50" : "bg-gray-50"
                          }`}>
                            <RiMailLine className={`h-5 w-5 ${
                              email.type === "sent" ? "text-blue-600" : "text-gray-600"
                            }`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-start justify-between gap-2">
                              <h4 className="font-medium text-gray-900">{email.subject}</h4>
                              <Badge variant={email.status === "read" ? "default" : "secondary"}>
                                {email.status}
                              </Badge>
                            </div>
                            {email.summary && (
                              <p className="mb-2 line-clamp-2 text-sm text-gray-600">
                                {email.summary}
                              </p>
                            )}
                            {email.recipient && (
                              <p className="mb-2 text-xs text-gray-500">
                                {email.type === "sent" ? "To: " : "From: "}{email.recipient}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <RiTimeLine className="h-3 w-3" />
                                {format(email.date, "MMM d, yyyy 'at' h:mm a")}
                              </div>
                              <div className="flex items-center gap-1 capitalize">
                                <RiMailLine className="h-3 w-3" />
                                {email.type}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Activity Detail Dialog */}
      <Dialog open={!!selectedActivity} onOpenChange={(open) => !open && setSelectedActivity(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {selectedActivity?.type === "call" && (
                <>
                  <RiPhoneLine className="h-5 w-5 text-blue-600" />
                  {"client" in selectedActivity.data ? selectedActivity.data.client : "Call"}
                </>
              )}
              {selectedActivity?.type === "meeting" && (
                <>
                  <RiCalendarLine className="h-5 w-5 text-green-600" />
                  {"title" in selectedActivity.data ? selectedActivity.data.title : "Meeting"}
                </>
              )}
              {selectedActivity?.type === "email" && (
                <>
                  <RiMailLine className="h-5 w-5 text-blue-600" />
                  {"subject" in selectedActivity.data ? selectedActivity.data.subject : "Email"}
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Time and Duration */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <RiTimeLine className="h-4 w-4" />
                {selectedActivity && format(selectedActivity.data.date, "EEEE, MMMM d, yyyy 'at' h:mm a")}
              </div>
              {selectedActivity?.type === "call" && "duration" in selectedActivity.data && (
                <div className="flex items-center gap-1">
                  <RiPhoneLine className="h-4 w-4" />
                  {selectedActivity.data.duration} minutes
                </div>
              )}
              {selectedActivity?.type === "meeting" && "duration" in selectedActivity.data && (
                <>
                  <div className="flex items-center gap-1">
                    <RiCalendarLine className="h-4 w-4" />
                    {selectedActivity.data.duration} minutes
                  </div>
                  {"attendees" in selectedActivity.data && (
                    <div className="flex items-center gap-1">
                      <RiUserLine className="h-4 w-4" />
                      {selectedActivity.data.attendees} attendees
                    </div>
                  )}
                </>
              )}
            </div>

            <Separator />

            {/* Attendees (for meetings) */}
            {selectedActivity?.type === "meeting" && "attendeesList" in selectedActivity.data && selectedActivity.data.attendeesList && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Attendees
                </h3>
                <div className="space-y-1">
                  {selectedActivity.data.attendeesList.map((attendee, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-400"></span>
                      {attendee}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            {selectedActivity && "summary" in selectedActivity.data && selectedActivity.data.summary && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Summary
                </h3>
                <p className="leading-relaxed text-gray-700">
                  {selectedActivity.data.summary}
                </p>
              </div>
            )}

            {/* Key Points */}
            {selectedActivity && "keyPoints" in selectedActivity.data && selectedActivity.data.keyPoints && selectedActivity.data.keyPoints.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Key Points ({selectedActivity.data.keyPoints.length})
                </h3>
                <ul className="space-y-2">
                  {selectedActivity.data.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm leading-relaxed text-gray-700">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400"></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Email Recipient */}
            {selectedActivity?.type === "email" && "recipient" in selectedActivity.data && selectedActivity.data.recipient && (
              <div>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  {"type" in selectedActivity.data && selectedActivity.data.type === "sent" ? "To" : "From"}
                </h3>
                <p className="text-sm text-gray-700">{selectedActivity.data.recipient}</p>
              </div>
            )}

            {/* Status Badge */}
            <div className="flex items-center gap-2">
              {selectedActivity?.type === "call" && "outcome" in selectedActivity.data && (
                <Badge className={getOutcomeColor(selectedActivity.data.outcome)}>
                  {selectedActivity.data.outcome}
                </Badge>
              )}
              {selectedActivity?.type === "meeting" && "status" in selectedActivity.data && (
                <Badge className={getStatusColor(selectedActivity.data.status)}>
                  {selectedActivity.data.status}
                </Badge>
              )}
              {selectedActivity?.type === "email" && "status" in selectedActivity.data && (
                <Badge variant={selectedActivity.data.status === "read" ? "default" : "secondary"}>
                  {selectedActivity.data.status}
                </Badge>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
