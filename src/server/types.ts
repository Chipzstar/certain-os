export type Attendee = {
  email: string;
  name: string;
  responseStatus: string;
};

export interface ProbabilityDrivers {
  scoring_breakdown: {
    historical_score: number;
    engagement_factor: number;
    days_factor: number;
    invite_response_score: number;
    time_score: number;
    total: number;
  };
  touchpoint_summary: {
    emails_sent: number;
    emails_received: number;
    calls_completed: number;
    previous_meetings: number;
    total_touchpoints: number;
    last_contact_at: string | null;
  };
  last_contact_at: string | null;
  engagement_trend: "increasing" | "stable" | "decreasing" | "unknown";
  risk_factors: string[];
}

export interface SalesforceData {
  id: number;
  call_uuid: string;
  call_type: string;         // Could also be 'voicemail', etc.
  started_at: string;
  ended_at: string;
  duration: number;
  outcome: string;
  direction: string;         // or "inbound"
  user_id: number;
  person_id: number;
  recording_url: string;
  disposition: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface EmailParticipant {
  email: string;
  name: string;
}

export interface MeetingAlert {
  type: string;
  severity: "info" | "warning" | "critical";
  message: string;
  createdAt: Date;
}

export interface SuggestedAction {
  action: string;
  priority: "low" | "medium" | "high";
  dueDate?: Date;
}

export interface TranscriptData {
  transcript_id: string;
  bot_id: string;
  segment_count?: number;
  word_count?: number;
  fetched_at?: string;
  format_version?: string;
}