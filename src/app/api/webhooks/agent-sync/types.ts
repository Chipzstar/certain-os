type CRMAction = {
  touchpoint_type: "meeting" | "call" | "email";
  touchpoint_id: string;
  tasks_created: number;
  stage_updates: number;
  actions: string[];
  timestamp: string;
};

type SlackMessage = {
  message_id: string;
  timestamp: string;
};

type MeetingFeedback = {
  feedback_id: string;
  meeting_id: string;
  meeting_url: string;
  sentiment: string;
  summary: string;
  prospect_qualification: string;
  qualification_score: number;
  timestamp: string;
};

type MeetingAnalysisUpdate = {
  meeting_id: string;
  action_items_count: number;
  meeting_url: string;
  quality_score: number;
  sentiment: string;
  summary: string;
  key_topics: string[];
  next_steps: string;
  pain_points: string[];
  prospect_qualification: string;
  timestamp: string;
};

type EngagementScoreUpdate = {
  entity_type: "meeting" | "call" | "email" | "account" | "prospect";
  entity_id: string;
  previous_score: number;
  new_score: number;
  factors: string[];
  timestamp: string;
};

type ShowUpProbabilityUpdate = {
  meeting_id: string;
  previous_probability: number;
  probability: number;
  factors: string[];
  timestamp: string;
};

type AccountSync = {
  processed: number;
  failed: number;
  timestamp: string;
};

type ProspectSync = {
  processed: number;
  failed: number;
  timestamp: string;
};

type CallInsight = {
  insight_id: string;
  call_id: string;
  insight_type: string;
  quality_score: number;
  severity: "info" | "warning" | "critical";
  priority: "low" | "medium" | "high" | "best-practice";
  confidence: number;
  recommendations: string[];
  timestamp: string;
};

export type AgentRunMetadata = {
  crm_actions?: Partial<CRMAction>[];
  slack_messages?: Partial<SlackMessage>[];
  meeting_feedbacks?: Partial<MeetingFeedback>[];
  meeting_analysis_updates?: Partial<MeetingAnalysisUpdate>[];
  engagement_score_updates?: Partial<EngagementScoreUpdate>[];
  show_up_probability_updates?: Partial<ShowUpProbabilityUpdate>[];
  account_syncs?: Partial<AccountSync>[];
  prospect_syncs?: Partial<ProspectSync>[];
  call_insights?: Partial<CallInsight>[];
};