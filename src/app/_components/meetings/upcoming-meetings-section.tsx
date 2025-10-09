"use client";

import { useState } from "react";
import {
  RiDownloadLine,
  RiCloseLine,
  RiLightbulbLine,
  RiMagicLine,
  RiUserAddLine,
  RiBellLine,
  RiMailLine,
} from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { AssignToRepDialog } from "../modals/assign-to-rep-dialog";
import { NotifyTeamDialog } from "../modals/notify-team-dialog";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { DraftEmailDialog } from "../modals/draft-email-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";

interface Meeting {
  rep: {
    name: string;
    avatar: string;
  };
  account: string;
  time: string;
  status: "accepted" | "pending" | "declined";
  meetingType: string;
  showProbability: string;
  participants: string;
  location: string;
  aiRecommendations: string[];
}

const meetingsData: Meeting[] = [
  {
    rep: {
      name: "Sarah Johnson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg",
    },
    account: "Acme Corp",
    time: "Today, 2:00 PM",
    status: "accepted",
    meetingType: "Discovery Call",
    showProbability: "92%",
    participants: "Sarah Johnson, John Doe (Acme Corp)",
    location: "Zoom Meeting",
    aiRecommendations: [
      "Send confirmation reminder 2 hours before meeting",
      "Prepare discovery questions based on company research",
    ],
  },
  {
    rep: {
      name: "Mike Chen",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    },
    account: "TechFlow Inc",
    time: "Tomorrow, 10:30 AM",
    status: "pending",
    meetingType: "Demo Call",
    showProbability: "78%",
    participants: "Mike Chen, Jane Smith (TechFlow Inc)",
    location: "Google Meet",
    aiRecommendations: [
      "Follow up on pending meeting confirmation",
      "Review product demo materials for technical audience",
      "Prepare answers for common technical objections",
    ],
  },
  {
    rep: {
      name: "Alex Rivera",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg",
    },
    account: "DataCore Systems",
    time: "Tomorrow, 3:15 PM",
    status: "accepted",
    meetingType: "Qualification Call",
    showProbability: "88%",
    participants: "Alex Rivera, Bob Johnson (DataCore Systems)",
    location: "Microsoft Teams",
    aiRecommendations: [
      "Review previous meeting notes",
      "Prepare BANT qualification questions",
    ],
  },
  {
    rep: {
      name: "Emma Thompson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg",
    },
    account: "GlobalTech Solutions",
    time: "Friday, 11:00 AM",
    status: "declined",
    meetingType: "Discovery Call",
    showProbability: "0%",
    participants: "Emma Thompson, Mark Wilson (GlobalTech Solutions)",
    location: "Zoom Meeting",
    aiRecommendations: [
      "Reach out to reschedule meeting",
      "Send value proposition reminder email",
    ],
  },
];

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  declined: { label: "Declined", variant: "error" as const },
};

export function UpcomingMeetingsSection() {
  const [selectedRep, setSelectedRep] = useState("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);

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
      { metric: "AI Recommendations:", value: `${selectedMeeting.aiRecommendations.length} actions` }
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
              <Select value={selectedRep} onValueChange={setSelectedRep}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="All Reps" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reps</SelectItem>
                  <SelectItem value="sarah">Sarah Johnson</SelectItem>
                  <SelectItem value="mike">Mike Chen</SelectItem>
                  <SelectItem value="alex">Alex Rivera</SelectItem>
                  <SelectItem value="emma">Emma Thompson</SelectItem>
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
                    Time
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {meetingsData.map((meeting, index) => (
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
                    <td className="py-4 text-gray-700">{meeting.time}</td>
                    <td className="py-4">
                      <Badge variant={statusConfig[meeting.status].variant}>
                        {statusConfig[meeting.status].label}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
                    </div>
                  </div>

                  {/* AI Recommendations */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <RiLightbulbLine className="h-5 w-5 text-indigo-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        AI Recommendations
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {selectedMeeting.aiRecommendations.map(
                        (recommendation, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3 rounded-lg bg-indigo-50 p-4"
                          >
                            <RiLightbulbLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-600" />
                            <p className="text-sm text-gray-700">
                              {recommendation}
                            </p>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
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

