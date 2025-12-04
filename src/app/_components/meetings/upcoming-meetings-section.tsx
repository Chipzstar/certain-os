"use client";

import {
  format,
  isToday as isTodayFn,
  isTomorrow as isTomorrowFn,
} from "date-fns";
import { FilterX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { MeetingsDataTable, type MeetingsDataTableHandle } from "~/components/meetings-data-table";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { type MeetingDetail } from "~/lib/types";
import { parseActionItems } from "~/lib/utils/meeting-utils";
import type { RouterOutputs } from "~/trpc/react";
import { MeetingDetailDrawer } from "./meeting-detail-drawer";
type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];
type DatabaseMeeting = RouterOutputs["meetings"]["getMeetings"][number];

interface UpcomingMeetingsSectionProps {
  meetings: DatabaseMeeting[];
  teamMembers: TeamMember[];
  isLoading?: boolean;
}

export function UpcomingMeetingsSection({
  meetings,
  teamMembers: _teamMembers,
  isLoading = false,
}: UpcomingMeetingsSectionProps) {
  const router = useRouter();
  const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const defaultTab = searchParams.get('tab') === 'past' ? 'past' : 'upcoming';
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  // Refs for table instances
  const upcomingTableRef = useRef<MeetingsDataTableHandle>(null);
  const pastTableRef = useRef<MeetingsDataTableHandle>(null);

  // Filter for scheduled and in-progress meetings
  const upcomingMeetings = useMemo(() => {
    return meetings.filter((m) => ["scheduled", "in-progress"].includes(m.status));
  }, [meetings]);

  // Filter for meetings that are not scheduled or in-progress
  const completedMeetings = useMemo(() => {
    return meetings
      .filter((m) => m.status !== "scheduled" && m.status !== "in-progress")
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [meetings]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<DatabaseMeeting | null>(null);

  function handleClearFilters() {
    if (activeTab === "upcoming") {
      upcomingTableRef.current?.clearAllFilters();
    } else {
      pastTableRef.current?.clearAllFilters();
    }
  }

  function handleMeetingClick(meeting: DatabaseMeeting) {
    setSelectedMeeting(meeting);
    setDrawerOpen(true);
  }

  function handlePastMeetingClick(meeting: DatabaseMeeting) {
    // Preserve the tab state in URL
    router.push(`/meetings/${meeting.id}?tab=past`);
  }

  return (
    <>
      <section className="mb-8">
        <CustomCard className="rounded-none border-l-0 border-r-0 border-t-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-6 bg-transparent p-0 h-auto border-b border-gray-200 rounded-none w-full justify-between">
              <div className="flex">
                <TabsTrigger 
                  value="upcoming"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2"
                >
                  Upcoming
                </TabsTrigger>
                <TabsTrigger 
                  value="past"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2"
                >
                  Past
                </TabsTrigger>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-8 gap-2 text-gray-600 hover:text-gray-900"
              >
                <FilterX className="h-4 w-4" />
                Clear all filters
              </Button>
            </TabsList>
            
            <TabsContent value="upcoming" className="mt-0">
              <MeetingsDataTable
                ref={upcomingTableRef}
                data={upcomingMeetings}
                isLoading={isLoading}
                onRowClick={handleMeetingClick}
                type="upcoming"
              />
            </TabsContent>
            
            <TabsContent value="past" className="mt-0">
              <MeetingsDataTable
                ref={pastTableRef}
                data={completedMeetings.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())}
                isLoading={isLoading}
                onRowClick={handlePastMeetingClick}
                type="past"
              />
            </TabsContent>
          </Tabs>
        </CustomCard>
      </section>

      {/* Meeting Details Drawer */}
      <MeetingDetailDrawer
        meeting={selectedMeeting ? transformMeetingForDrawer(selectedMeeting) : null}
        isUrl={selectedMeeting?.location?.includes("http") ?? false}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}

// Helper to transform DatabaseMeeting to MeetingDetail format for the drawer
function transformMeetingForDrawer(dbMeeting: DatabaseMeeting): MeetingDetail {
  const meetingTime = new Date(dbMeeting.startTime);
  let timeDisplay = format(meetingTime, "P");
  
  if (isTodayFn(meetingTime)) {
    timeDisplay = `Today, ${format(meetingTime, "h:mm a")}`;
  } else if (isTomorrowFn(meetingTime)) {
    timeDisplay = `Tomorrow, ${format(meetingTime, "h:mm a")}`;
  } else {
    timeDisplay = format(meetingTime, "EEE, MMM d, h:mm a");
  }

  let uiStatus: "accepted" | "pending" | "declined" | "in-progress";
  if (dbMeeting.status === "scheduled") {
    const acceptedAttendees = dbMeeting.attendees.filter(
      (a) => a.responseStatus === "accepted",
    );
    uiStatus = acceptedAttendees.length > 0 ? "accepted" : "pending";
  } else if (dbMeeting.status === "in-progress") {
    uiStatus = "in-progress";
  } else if (dbMeeting.status === "cancelled") {
    uiStatus = "declined";
  } else {
    uiStatus = "pending";
  }

  const bdrName = dbMeeting.bdr?.name ?? "Unknown Rep";
  const bdrImage = dbMeeting.bdr?.image;
  const accountName = dbMeeting.account && typeof dbMeeting.account === 'object' && 'name' in dbMeeting.account && typeof dbMeeting.account.name === 'string'
    ? dbMeeting.account.name
    : "Unknown Account";
  const accountId = dbMeeting.account && typeof dbMeeting.account === 'object' && 'id' in dbMeeting.account && typeof dbMeeting.account.id === 'string'
    ? dbMeeting.account.id
    : null;
  
  return {
    id: dbMeeting.id,
    rep: {
      name: bdrName,
      avatar: bdrImage ?? `https://ui-avatars.com/api/?name=${bdrName}`,
    },
    account: accountName,
    accountId,
    time: timeDisplay,
    status: uiStatus,
    meetingType: dbMeeting.meetingType
      ? `${dbMeeting.meetingType.charAt(0).toUpperCase() + dbMeeting.meetingType.slice(1)} Call`
      : "Meeting",
    showProbability: `${dbMeeting.probability ?? 50}%`,
    participants: dbMeeting.attendees
      .map((a) => {
        const emailParts = a.email?.split("@");
        const domain = emailParts && emailParts.length > 1 ? emailParts[1] : null;
        return domain ? `${a.name ?? a.email} (${domain})` : (a.name ?? a.email ?? "Unknown");
      })
      .join(", "),
    attendees: dbMeeting.attendees,
    location: dbMeeting.location ?? dbMeeting.meetingLink ?? "Virtual Meeting",
    aiRecommendations: (() => {
      const actionItems = parseActionItems(dbMeeting.aiActionItems);
      return actionItems.length > 0
        ? actionItems.map(item => item.task)
        : [
            "Send confirmation reminder 2 hours before meeting",
            "Prepare meeting agenda and materials",
            "Review prospect's background and company information",
          ];
    })(),
    booked: dbMeeting.booked,
    alerts: dbMeeting.alerts,
    probability: dbMeeting.probability,
    probabilityDrivers: dbMeeting.probabilityDrivers,
    hasRecording: dbMeeting.hasRecording,
    recordingStatus: dbMeeting.recordingStatus ?? undefined,
    recordingUrl: dbMeeting.recordingUrl,
    recordingDuration: dbMeeting.recordingDuration,
    transcriptData: dbMeeting.transcriptData,
    aiSummary: dbMeeting.aiSummary,
    aiActionItems: dbMeeting.aiActionItems, // Already a JSON string from the router
    sentiment: dbMeeting.sentiment,
  };
}
