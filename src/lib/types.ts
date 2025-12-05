import type { RouterOutputs } from "~/trpc/react";
import type { Attendee, ProbabilityDrivers, MeetingAlert } from "~/server/types";

// Report type from schema
export type Report = RouterOutputs["reports"]["getReports"][number];
export type Agent = {
  name: string;
  avatar: string;
  description: string;
  placeholder: string;
};

export type TimeRange = "7d" | "30d" | "90d" | "6m" | "1y" | "custom";

export interface TimeFilterOption {
  value: TimeRange;
  label: string;
  days: number;
}

/**
 * Meeting detail data structure used for displaying meeting information
 * in UI components like the meeting detail drawer and upcoming meetings section.
 */
export interface MeetingDetail {
  id?: string; // Meeting ID for linking
  rep: {
    name: string;
    avatar: string;
  };
  account: string | undefined;
  accountId?: string | null; // For touchpoints section
  time: string;
  status: "accepted" | "pending" | "declined" | "in-progress";
  meetingType: string;
  showProbability: string;
  participants: string;
  attendees: Attendee[];
  location: string;
  aiRecommendations: string[];
  booked: Date | null;
  alerts: MeetingAlert[];
  probability: number | null;
  probabilityDrivers?: ProbabilityDrivers | null;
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

