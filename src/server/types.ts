export type Attendee = {
  email: string;
  name: string;
  responseStatus: string;
};

export type Organizer = {
  email: string;
  name: string;
};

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

export interface EmailLabel {
  name: string;
  id: string;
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