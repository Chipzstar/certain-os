import type { RouterOutputs } from "~/trpc/react";

// Agent Run types from tRPC outputs
export type AgentRunSummary = RouterOutputs["agents"]["getAgentRuns"]["runs"][number];
export type AgentRunDetails = RouterOutputs["agents"]["getAgentRunDetails"];
export type LinkedActions = RouterOutputs["agents"]["getLinkedActions"];
export type AgentStats = RouterOutputs["agents"]["getAgentStats"];
export type UnifiedAction = RouterOutputs["agents"]["getUnifiedActions"]["actions"][number];

// Filter state
export interface AgentActionFilters {
  actionType?: UnifiedActionType;
  agentType?: "email_sync" | "meeting_sync" | "call_sync" | "salesforce_sync" | "slack_bot";
  status?: "running" | "completed" | "failed" | "partial";
  scope?: "bdr" | "team" | "company";
  startDate?: Date;
  endDate?: Date;
}

// Unified action types
export type UnifiedActionType =
  | "agent_run"
  | "salesforce_note"
  | "crm_action"
  | "slack_message";

// Linked action union type
export type LinkedAction =
  | { type: "salesforceNote"; data: LinkedActions["salesforceNotes"][number] }
  | { type: "crmAction"; data: LinkedActions["crmActions"][number] }
  | { type: "slackMessage"; data: LinkedActions["slackMessages"][number] }
  | { type: "emailInsight"; data: LinkedActions["emailInsights"][number] }
  | { type: "callInsight"; data: LinkedActions["callInsights"][number] }
  | { type: "meetingFeedback"; data: LinkedActions["meetingFeedbacks"][number] };

// Agent type display names
export const AGENT_TYPE_LABELS: Record<string, string> = {
  email_sync: "Email Sync",
  meeting_sync: "Meeting Sync",
  call_sync: "Call Sync",
  salesforce_sync: "Salesforce Sync",
  slack_bot: "Slack Bot",
};

// Status display names and colors
export const STATUS_CONFIG = {
  running: {
    label: "Running",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: "pulse",
  },
  completed: {
    label: "Completed",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: "check",
  },
  failed: {
    label: "Failed",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: "x",
  },
  partial: {
    label: "Partial",
    color: "bg-yellow-50 text-yellow-700 border-yellow-200",
    icon: "alert",
  },
} as const;

// Scope display names
export const SCOPE_LABELS: Record<string, string> = {
  bdr: "BDR",
  team: "Team",
  company: "Company",
};

// Action type display names and colors
export const ACTION_TYPE_CONFIG = {
  agent_run: {
    label: "Agent Run",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: "activity",
  },
  salesforce_note: {
    label: "Salesforce Note",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    icon: "file-text",
  },
  crm_action: {
    label: "CRM Action",
    color: "bg-orange-50 text-orange-700 border-orange-200",
    icon: "zap",
  },
  slack_message: {
    label: "Slack Message",
    color: "bg-pink-50 text-pink-700 border-pink-200",
    icon: "message-square",
  },
} as const;

