export interface AgentDetail {
  id: string;
  name: string;
  type: string;
  icon: string;
  description: string;
  actions: number;
  approvalRate: number;
  enabled: boolean;
}

export interface RecentAction {
  id: string;
  agentName: string;
  agentIcon: string;
  description: string;
  status: "Approved" | "Pending" | "Rejected";
  timestamp: string;
}

export const agentDetails: AgentDetail[] = [
  {
    id: "1",
    name: "Chloe",
    type: "Meetings AI",
    icon: "🎥",
    description: "Prevents no-shows, reschedules, and follows up automatically.",
    actions: 312,
    approvalRate: 82,
    enabled: true,
  },
  {
    id: "2",
    name: "Andy",
    type: "Pipeline AI",
    icon: "📊",
    description: "Finds dead deals, ghost opps, and nudges reps to take action.",
    actions: 487,
    approvalRate: 89,
    enabled: true,
  },
  {
    id: "3",
    name: "Taylor",
    type: "CRM AI",
    icon: "💼",
    description: "Auto-logs notes, updates fields, and merges duplicate records.",
    actions: 448,
    approvalRate: 91,
    enabled: true,
  },
];

export const recentActions: RecentAction[] = [
  {
    id: "1",
    agentName: "Chloe",
    agentIcon: "🎥",
    description: "Rescheduled 4 meetings this week",
    status: "Approved",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    agentName: "Andy",
    agentIcon: "📊",
    description: "Flagged 12 ghost opps for closure",
    status: "Approved",
    timestamp: "5 hours ago",
  },
  {
    id: "3",
    agentName: "Taylor",
    agentIcon: "💼",
    description: "Auto-filled 85 missing next steps",
    status: "Pending",
    timestamp: "1 day ago",
  },
];

