"use client";

import { RiDownloadLine, RiMagicLine } from "@remixicon/react";
import {
  format,
  isToday as isTodayFn,
  isTomorrow as isTomorrowFn,
} from "date-fns";
import { CircleDot, Clock, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  getRecordingStatusColor,
  getRecordingStatusLabel,
} from "~/lib/utils/meeting-utils";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import type { RouterOutputs } from "~/trpc/react";
import {
  AIWorkflowDialog,
  type WorkflowContext,
} from "../modals/ai-workflow-dialog";
import { MeetingDetailDrawer } from "./meeting-detail-drawer";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];
type DatabaseMeeting = RouterOutputs["meetings"]["getMeetings"][number];

interface Attendee {
  email: string;
  name: string;
  responseStatus: string;
}

interface Meeting {
  rep: {
    name: string;
    avatar: string;
  };
  account: string | undefined;
  time: string;
  status: "accepted" | "pending" | "declined";
  meetingType: string;
  showProbability: string;
  participants: string;
  attendees: Attendee[];
  location: string;
  aiRecommendations: string[];
  booked: Date | null;
  alerts: Array<{
    type: string;
    severity: "info" | "warning" | "critical";
    message: string;
    createdAt: Date;
  }>;
  probability: number | null;
  suggestedActions: Array<{
    action: string;
    priority: "low" | "medium" | "high";
    dueDate?: Date;
  }>;
  // Recording fields
  hasRecording?: boolean;
  recordingStatus?: string;
  recordingUrl?: string | null;
  recordingDuration?: number | null;
  transcriptData?: string | null;
  // AI insights fields
  aiSummary?: string | null;
  aiActionItems?: string | null;
  sentiment?: string | null;
}

interface UpcomingMeetingsSectionProps {
  meetings: DatabaseMeeting[];
  teamMembers: TeamMember[];
  isLoading?: boolean;
  bdrFilter?: string;
  onBdrFilterChange: (bdrFilter: string | undefined) => void;
}

// Helper function to transform database meeting to UI meeting format
function transformMeeting(dbMeeting: DatabaseMeeting): Meeting {
  const meetingTime = new Date(dbMeeting.startTime);

  // Format time display

  let timeDisplay = format(meetingTime, "P"); // fallback display

  if (isTodayFn(meetingTime)) {
    timeDisplay = `Today, ${format(meetingTime, "h:mm a")}`;
  } else if (isTomorrowFn(meetingTime)) {
    timeDisplay = `Tomorrow, ${format(meetingTime, "h:mm a")}`;
  } else {
    timeDisplay = format(meetingTime, "EEE, MMM d, h:mm a");
  }

  // Extract account name from title (assuming format like "Discovery Call with Prospect 1")
  const accountMatch = /with (.+)/i.exec(dbMeeting.title);
  const account = accountMatch ? accountMatch[1] : "Unknown Account";

  // Map database status to UI status
  let uiStatus: "accepted" | "pending" | "declined";
  if (dbMeeting.status === "scheduled") {
    // Check attendee response status to determine if accepted/pending
    const acceptedAttendees = dbMeeting.attendees.filter(
      (a) => a.responseStatus === "accepted",
    );
    uiStatus = acceptedAttendees.length > 0 ? "accepted" : "pending";
  } else if (dbMeeting.status === "cancelled") {
    uiStatus = "declined";
  } else {
    uiStatus = "pending"; // For completed, no-show, etc.
  }

  // Use database probability if available, otherwise generate based on status and sentiment
  let showProbability = `${dbMeeting.probability}%`;
  if (dbMeeting.status === "cancelled") {
    showProbability = "0%";
  }

  // Generate participants string
  const participants = dbMeeting.attendees
    .map((a) => `${a.name} (${a.email.split("@")[1]})`)
    .join(", ");

  // Use AI action items as recommendations, or generate default ones
  // Note: aiActionItems is already parsed as string[] in the tRPC router
  const aiRecommendations =
    dbMeeting.aiActionItems.length > 0
      ? dbMeeting.aiActionItems
      : [
          "Send confirmation reminder 2 hours before meeting",
          "Prepare meeting agenda and materials",
          "Review prospect's background and company information",
        ];

  return {
    rep: {
      name: dbMeeting.bdr?.name ?? "Unknown Rep",
      avatar:
        dbMeeting.bdr?.image ??
        "https://ui-avatars.com/api/?name=" + dbMeeting.bdr?.name,
    },
    account,
    time: timeDisplay,
    status: uiStatus,
    meetingType: dbMeeting.meetingType
      ? `${dbMeeting.meetingType.charAt(0).toUpperCase() + dbMeeting.meetingType.slice(1)} Call`
      : "Meeting",
    showProbability,
    participants,
    attendees: dbMeeting.attendees,
    location: dbMeeting.location ?? dbMeeting.meetingLink ?? "Virtual Meeting",
    aiRecommendations,
    booked: dbMeeting.booked,
    alerts: dbMeeting.alerts,
    probability: dbMeeting.probability,
    suggestedActions: dbMeeting.suggestedActions,
    // Recording fields
    hasRecording: dbMeeting.hasRecording,
    recordingStatus: dbMeeting.recordingStatus ?? undefined,
    recordingUrl: dbMeeting.recordingUrl,
    recordingDuration: dbMeeting.recordingDuration,
    transcriptData: dbMeeting.transcriptData,
    // AI insights fields
    aiSummary: dbMeeting.aiSummary,
    aiActionItems: 
      // Convert back to JSON string for the Meeting interface (already parsed by tRPC router)
      dbMeeting.aiActionItems.length > 0 ? JSON.stringify(dbMeeting.aiActionItems) : null,
    sentiment: dbMeeting.sentiment,
  };
}

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  declined: { label: "Declined", variant: "error" as const },
};

export function UpcomingMeetingsSection({
  meetings,
  teamMembers,
  isLoading = false,
  bdrFilter,
  onBdrFilterChange,
}: UpcomingMeetingsSectionProps) {
  const router = useRouter();

  // Transform database meetings to UI format and filter for upcoming/scheduled meetings
  const allUpcomingMeetings = useMemo(() => {
    return meetings
      .filter((m) => m.status === "scheduled")
      .map(transformMeeting);
  }, [meetings]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(allUpcomingMeetings.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const upcomingMeetings = allUpcomingMeetings.slice(startIndex, endIndex);

  const handleMeetingClick = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setDrawerOpen(true);
  };

  // Handle BDR filter change
  function handleBdrFilterChange(value: string) {
    setCurrentPage(1); // Reset to first page when filter changes
    if (value === "all") {
      onBdrFilterChange(undefined);
    } else {
      onBdrFilterChange(value);
    }
  }
  // Build context for the AI workflow dialog based on selected meeting
  const workflowContext: WorkflowContext | undefined = selectedMeeting
    ? {
        currentState: `Upcoming Meeting - ${selectedMeeting.rep.name} with ${selectedMeeting.account}. ${selectedMeeting.meetingType} scheduled for ${selectedMeeting.time}. Status: ${statusConfig[selectedMeeting.status].label}. Show probability: ${selectedMeeting.showProbability}.`,
        historicalPerformance: [
          {
            metric: "Show Probability:",
            value: selectedMeeting.showProbability,
          },
          {
            metric: "Status:",
            value: statusConfig[selectedMeeting.status].label,
          },
          { metric: "Meeting Type:", value: selectedMeeting.meetingType },
          {
            metric: "Suggested Actions:",
            value: String(selectedMeeting.suggestedActions.length),
          },
        ],
        executionSteps: selectedMeeting.aiRecommendations
          .slice(0, 3)
          .concat(
            selectedMeeting.aiRecommendations.length > 3
              ? ["Monitor meeting attendance and follow-up"]
              : ["Ensure meeting preparation is complete"],
          ),
        workflowSummary:
          selectedMeeting.status === "declined"
            ? "Execute re-engagement and rescheduling workflow to recover this meeting opportunity."
            : selectedMeeting.status === "pending"
              ? "Send confirmation reminder and prepare meeting materials to maximize show probability."
              : `Prepare for ${selectedMeeting.meetingType.toLowerCase()} with focus on AI-recommended actions.`,
      }
    : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={
          selectedMeeting
            ? `Meeting Prep: ${selectedMeeting.account}`
            : "Meeting Preparation"
        }
        workflowDescription={
          selectedMeeting
            ? `${selectedMeeting.meetingType} - ${selectedMeeting.time}`
            : "AI-powered meeting preparation"
        }
        context={workflowContext}
      />
      <section className="mb-8">
        <CustomCard>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Upcoming Meetings
            </h2>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/meetings/insights")}
              >
                <RiMagicLine className="mr-2 h-4 w-4" />
                View Insights
              </Button>
              <Select
                value={bdrFilter ?? "all"}
                onValueChange={handleBdrFilterChange}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="All Reps" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reps</SelectItem>
                  {teamMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <RiDownloadLine className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Rep
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Account
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Meeting Type
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Time
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Show Probability
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Recording
                  </th>
                  <th className="pb-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                    Alerts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                        <p className="text-sm text-gray-500">
                          Loading meetings...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : upcomingMeetings.length > 0 ? (
                  upcomingMeetings.map((meeting, index) => (
                    <tr
                      key={index}
                      className="group cursor-pointer hover:bg-gray-50"
                      onClick={() => handleMeetingClick(meeting)}
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={meeting.rep.avatar}
                            alt={meeting.rep.name}
                            className="h-8 w-8 rounded-full"
                          />
                          <span className="font-medium text-gray-900">
                            {meeting.rep.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 text-gray-700">{meeting.account}</td>
                      <td className="py-4 text-gray-700">
                        {meeting.meetingType}
                      </td>
                      <td className="py-4 text-gray-700">{meeting.time}</td>
                      <td className="py-4">
                        <Badge variant={statusConfig[meeting.status].variant}>
                          {statusConfig[meeting.status].label}
                        </Badge>
                      </td>
                      <td className="py-4 text-gray-700">
                        {meeting.showProbability}
                      </td>
                      <td className="py-4">
                        {meeting.recordingStatus && meeting.recordingStatus !== "idle" ? (
                          <Badge variant={getRecordingStatusColor(meeting.recordingStatus)}>
                            {meeting.recordingStatus === "recording" && (
                              <CircleDot className="mr-1 h-3 w-3 animate-pulse" />
                            )}
                            {meeting.recordingStatus === "scheduled" && (
                              <Clock className="mr-1 h-3 w-3" />
                            )}
                            {meeting.hasRecording && (
                              <Video className="mr-1 h-3 w-3" />
                            )}
                            {getRecordingStatusLabel(meeting.recordingStatus)}
                          </Badge>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-4">
                        {meeting.alerts.length > 0 ? (
                          <div className="flex items-center gap-1">
                            <div className="h-2 w-2 rounded-full bg-red-500"></div>
                            <span className="text-xs font-medium text-red-600">
                              {meeting.alerts.length} alert
                              {meeting.alerts.length > 1 ? "s" : ""}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            No alerts
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500">
                      No upcoming meetings found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center p-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) {
                          setCurrentPage(currentPage - 1);
                        }
                      }}
                      className={
                        currentPage <= 1 ? "pointer-events-none opacity-50" : ""
                      }
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => {
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(page);
                              }}
                              isActive={currentPage === page}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }
                      return null;
                    },
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) {
                          setCurrentPage(currentPage + 1);
                        }
                      }}
                      className={
                        currentPage >= totalPages
                          ? "pointer-events-none opacity-50"
                          : ""
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CustomCard>
      </section>

      {/* Meeting Details Drawer */}
      <MeetingDetailDrawer
        meeting={selectedMeeting}
        isUrl={selectedMeeting?.location.includes("http") ?? false}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onExecuteWorkflow={() => setWorkflowDialogOpen(true)}
      />
    </>
  );
}
