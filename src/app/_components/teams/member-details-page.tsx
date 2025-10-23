"use client";

import {
  RiArrowLeftLine,
  RiTimeLine,
  RiMailLine,
  RiPhoneLine,
  RiCalendarLine,
  RiBarChartLine,
  RiTrendingUpLine,
  RiTrendingDownLine,
  RiCheckLine,
  RiCloseLine,
  RiLoader4Line,
} from "@remixicon/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Skeleton } from "~/components/ui/skeleton";
import { formatDistanceToNow, format } from "date-fns";
import type { teamMember } from "~/server/db/schema";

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
    }>;
  };
}

interface MemberDetailsPageProps {
  member: typeof teamMember.$inferSelect;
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

// Loading skeleton component
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Skeleton */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-32" />
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div>
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-full" />
                </div>
                <div className="mt-2">
                  <Skeleton className="h-4 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs Skeleton */}
        <div className="space-y-6">
          <Skeleton className="h-10 w-full" />
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function MemberDetailsPage({ member, activity }: MemberDetailsPageProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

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

  // Show loading state if needed
  if (isLoading) {
    return <LoadingSkeleton />;
  }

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
                      alt={member.name}
                      className="h-12 w-12 rounded-lg object-cover"
                      width={48}
                      height={48}
                    />
                  ) : (
                    getInitials(member.name)
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{member.name}</h1>
                  <p className="text-sm text-gray-600">{member.email}</p>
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
                  <RiTrendingUpLine className="mr-1 h-4 w-4 text-green-500" />
                ) : (
                  <RiTrendingDownLine className="mr-1 h-4 w-4 text-red-500" />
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
                  <RiTrendingUpLine className="mr-1 h-4 w-4 text-green-500" />
                ) : (
                  <RiTrendingDownLine className="mr-1 h-4 w-4 text-red-500" />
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
                  <div className="space-y-4">
                    {activity.calls.recent.map((call) => (
                      <div
                        key={call.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-lg border border-gray-200 p-4 gap-3"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                            <RiPhoneLine className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 truncate">{call.client}</p>
                            <p className="text-sm text-gray-600">
                              {format(call.date, "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 sm:ml-auto">
                          <Badge className={getOutcomeColor(call.outcome)}>
                            {call.outcome}
                          </Badge>
                          <span className="text-sm text-gray-600">{call.duration}m</span>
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
                  <div className="space-y-4">
                    {activity.meetings.recent.map((meeting) => (
                      <div
                        key={meeting.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-lg border border-gray-200 p-4 gap-3"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                            <RiCalendarLine className="h-5 w-5 text-green-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 truncate">{meeting.title}</p>
                            <p className="text-sm text-gray-600">
                              {format(meeting.date, "MMM d, yyyy 'at' h:mm a")} • {meeting.attendees} attendees
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 sm:ml-auto">
                          <Badge className={getStatusColor(meeting.status)}>
                            {meeting.status}
                          </Badge>
                          <span className="text-sm text-gray-600">{meeting.duration}m</span>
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
                  <div className="space-y-4">
                    {activity.emails.recent.map((email) => (
                      <div
                        key={email.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-lg border border-gray-200 p-4 gap-3"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            email.type === "sent" ? "bg-blue-100" : "bg-gray-100"
                          }`}>
                            <RiMailLine className={`h-5 w-5 ${
                              email.type === "sent" ? "text-blue-600" : "text-gray-600"
                            }`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 truncate">{email.subject}</p>
                            <p className="text-sm text-gray-600">
                              {format(email.date, "MMM d, yyyy 'at' h:mm a")} • {email.type}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 sm:ml-auto">
                          <Badge variant={email.status === "read" ? "default" : "secondary"}>
                            {email.status}
                          </Badge>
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
    </div>
  );
}
