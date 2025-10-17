"use client";

import {
  RiBellLine,
  RiCloseLine,
  RiDownloadLine,
  RiMagicLine,
  RiMailLine,
  RiUserAddLine
} from "@remixicon/react";
import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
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
import { labelize } from "~/lib/utils";
import type { RouterOutputs } from "~/trpc/react";
import { api } from "~/trpc/react";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { AssignToRepDialog } from "../modals/assign-to-rep-dialog";
import { DraftEmailDialog } from "../modals/draft-email-dialog";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { NotifyTeamDialog } from "../modals/notify-team-dialog";
import { format, isToday as isTodayFn, isTomorrow as isTomorrowFn } from "date-fns";
import { useRouter } from "next/navigation";

type DatabaseMeeting = RouterOutputs["meetings"]["getMeetings"][number];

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
  location: string;
  aiRecommendations: string[];
  booked: Date | null;
  alerts: Array<{ type: string; severity: "info" | "warning" | "critical"; message: string; createdAt: Date }>;
  probability: number | null;
  suggestedActions: Array<{ action: string; priority: "low" | "medium" | "high"; dueDate?: Date }>;
}

interface UpcomingMeetingsSectionProps {
  meetings: DatabaseMeeting[];
  isLoading?: boolean;
  bdrFilter?: string;
  onBdrFilterChange: (bdrFilter: string) => void;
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
    const acceptedAttendees = dbMeeting.attendees.filter(a => a.responseStatus === "accepted");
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
    .map(a => `${a.name} (${a.email.split('@')[1]})`)
    .join(", ");

  // Use AI action items as recommendations, or generate default ones
  const aiRecommendations = dbMeeting.aiActionItems.length > 0 
    ? dbMeeting.aiActionItems 
    : [
        "Send confirmation reminder 2 hours before meeting",
        "Prepare meeting agenda and materials",
        "Review prospect's background and company information"
      ];

  return {
    rep: {
      name: dbMeeting.bdr?.name ?? "Unknown Rep",
      avatar: dbMeeting.bdr?.image ?? 'https://ui-avatars.com/api/?name=' + dbMeeting.bdr?.name,
    },
    account,
    time: timeDisplay,
    status: uiStatus,
    meetingType: dbMeeting.meetingType ? `${dbMeeting.meetingType.charAt(0).toUpperCase() + dbMeeting.meetingType.slice(1)} Call` : "Meeting",
    showProbability,
    participants,
    location: (dbMeeting.location ?? dbMeeting.meetingLink) ?? "Virtual Meeting",
    aiRecommendations,
    booked: dbMeeting.booked,
    alerts: dbMeeting.alerts,
    probability: dbMeeting.probability,
    suggestedActions: dbMeeting.suggestedActions,
  };
}

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  declined: { label: "Declined", variant: "error" as const },
};

export function UpcomingMeetingsSection({ meetings, isLoading = false, bdrFilter, onBdrFilterChange }: UpcomingMeetingsSectionProps) {
  const router = useRouter();
  
  // Fetch team members for BDR filter
  const { data: teamMembers = [] } = api.teams.getTeamMembers.useQuery();

  // Transform database meetings to UI format and filter for upcoming/scheduled meetings
  const allUpcomingMeetings = meetings
    .filter(m => m.status === "scheduled" && new Date(m.startTime) > new Date())
    .map(transformMeeting);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);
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

  // Build context for the AI workflow dialog based on selected meeting
  const workflowContext: WorkflowContext | undefined = selectedMeeting ? {
    currentState: `Upcoming Meeting - ${selectedMeeting.rep.name} with ${selectedMeeting.account}. ${selectedMeeting.meetingType} scheduled for ${selectedMeeting.time}. Status: ${statusConfig[selectedMeeting.status].label}. Show probability: ${selectedMeeting.showProbability}.`,
    historicalPerformance: [
      { metric: "Show Probability:", value: selectedMeeting.showProbability },
      { metric: "Status:", value: statusConfig[selectedMeeting.status].label },
      { metric: "Meeting Type:", value: selectedMeeting.meetingType },
      { metric: "Suggested Actions:", value: String(selectedMeeting.suggestedActions.length) }
    ],
    executionSteps: selectedMeeting.aiRecommendations.slice(0, 3).concat(
      selectedMeeting.aiRecommendations.length > 3 
        ? ["Monitor meeting attendance and follow-up"] 
        : ["Ensure meeting preparation is complete"]
    ),
    workflowSummary: selectedMeeting.status === "declined" 
      ? "Execute re-engagement and rescheduling workflow to recover this meeting opportunity."
      : selectedMeeting.status === "pending"
      ? "Send confirmation reminder and prepare meeting materials to maximize show probability."
      : `Prepare for ${selectedMeeting.meetingType.toLowerCase()} with focus on AI-recommended actions.`
  } : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={selectedMeeting ? `Meeting Prep: ${selectedMeeting.account}` : "Meeting Preparation"}
        workflowDescription={selectedMeeting ? `${selectedMeeting.meetingType} - ${selectedMeeting.time}` : "AI-powered meeting preparation"}
        context={workflowContext}
      />
      <AssignToRepDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
      />
      <NotifyTeamDialog
        open={notifyDialogOpen}
        onOpenChange={setNotifyDialogOpen}
      />
      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="Export Meeting Data"
        dataType="meetings"
      />
      <DraftEmailDialog
        open={draftEmailDialogOpen}
        onOpenChange={setDraftEmailDialogOpen}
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
              <Select value={bdrFilter} onValueChange={(value) => {
                onBdrFilterChange(value);
                setCurrentPage(1); // Reset to first page when filter changes
              }}>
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
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Rep
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Account
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Meeting Type
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Time
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Show Probability
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Alerts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center">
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
                      <td className="py-4 text-gray-700">{meeting.meetingType}</td>
                      <td className="py-4 text-gray-700">{meeting.time}</td>
                      <td className="py-4">
                        <Badge variant={statusConfig[meeting.status].variant}>
                          {statusConfig[meeting.status].label}
                        </Badge>
                      </td>
                      <td className="py-4 text-gray-700">{meeting.showProbability}</td>
                      <td className="py-4">
                        {meeting.alerts.length > 0 ? (
                          <div className="flex items-center gap-1">
                            <div className="h-2 w-2 rounded-full bg-red-500"></div>
                            <span className="text-xs text-red-600 font-medium">
                              {meeting.alerts.length} alert{meeting.alerts.length > 1 ? 's' : ''}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">No alerts</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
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
                      className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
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
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  })}
                  
                  <PaginationItem>
                    <PaginationNext 
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) {
                          setCurrentPage(currentPage + 1);
                        }
                      }}
                      className={currentPage >= totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CustomCard>
      </section>

      {/* Meeting Details Drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} direction="right">
        <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
          {selectedMeeting && (
            <div className="flex h-full flex-col">
              {/* Header */}
              <DrawerHeader className="border-b border-gray-200 p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <DrawerTitle className="text-xl font-semibold text-gray-900">
                      {selectedMeeting.rep.name} • {selectedMeeting.account}
                    </DrawerTitle>
                    <p className="mt-1 text-sm text-gray-500">
                      {selectedMeeting.time} • {selectedMeeting.meetingType}
                    </p>
                  </div>
                  <DrawerClose asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <RiCloseLine className="h-5 w-5 text-gray-400" />
                    </Button>
                  </DrawerClose>
                </div>
              </DrawerHeader>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Meeting Details */}
                  <div>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">
                      Meeting Details
                    </h3>
                    <div className="space-y-4 rounded-lg bg-gray-50 p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Status
                          </p>
                          <Badge
                            variant={statusConfig[selectedMeeting.status].variant}
                          >
                            {statusConfig[selectedMeeting.status].label}
                          </Badge>
                        </div>
                        <div>
                          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Show Probability
                          </p>
                          <p className="text-lg font-semibold text-gray-900">
                            {selectedMeeting.showProbability}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                          Participants
                        </p>
                        <p className="text-sm text-gray-900">
                          {selectedMeeting.participants}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                          Location
                        </p>
                        <p className="text-sm text-gray-900">
                          {selectedMeeting.location}
                        </p>
                      </div>
                      {selectedMeeting.booked && (
                        <div>
                          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Booked
                          </p>
                          <p className="text-sm text-gray-900">
                            {selectedMeeting.booked.toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Alerts */}
                  {selectedMeeting.alerts.length > 0 && (
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <RiBellLine className="h-5 w-5 text-red-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          Alerts
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {selectedMeeting.alerts.map((alert, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start gap-3 rounded-lg p-4 ${
                              alert.severity === "critical" 
                                ? "bg-red-50 border border-red-200" 
                                : alert.severity === "warning"
                                ? "bg-yellow-50 border border-yellow-200"
                                : "bg-blue-50 border border-blue-200"
                            }`}
                          >
                            <div className={`h-2 w-2 rounded-full mt-2 flex-shrink-0 ${
                              alert.severity === "critical" 
                                ? "bg-red-500" 
                                : alert.severity === "warning"
                                ? "bg-yellow-500"
                                : "bg-blue-500"
                            }`}></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {labelize(alert.type)}
                              </p>
                              <p className="text-sm text-gray-700 mt-1">
                                {alert.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(alert.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Actions */}
                  {selectedMeeting.suggestedActions.length > 0 && (
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <RiMagicLine className="h-5 w-5 text-purple-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          Suggested Actions
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {selectedMeeting.suggestedActions.map((action, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start gap-3 rounded-lg p-4 ${
                              action.priority === "high" 
                                ? "bg-purple-50 border border-purple-200" 
                                : action.priority === "medium"
                                ? "bg-indigo-50 border border-indigo-200"
                                : "bg-gray-50 border border-gray-200"
                            }`}
                          >
                            <div className={`h-2 w-2 rounded-full mt-2 flex-shrink-0 ${
                              action.priority === "high" 
                                ? "bg-purple-500" 
                                : action.priority === "medium"
                                ? "bg-indigo-500"
                                : "bg-gray-500"
                            }`}></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {action.action}
                              </p>
                              {action.dueDate && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Due: {new Date(action.dueDate).toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-gray-200 p-6">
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
                      onClick={() => setNotifyDialogOpen(true)}
                    >
                      <RiBellLine className="mr-2 h-4 w-4" />
                      Notify Team
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setExportDialogOpen(true)}
                    >
                      <RiDownloadLine className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setDraftEmailDialogOpen(true)}
                    >
                      <RiMailLine className="mr-2 h-4 w-4" />
                      AI-Draft Email
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => setDrawerOpen(false)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}

