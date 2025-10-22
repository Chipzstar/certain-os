import type { ChartDataPoint } from "~/lib/chartTypes";
import currency from "currency.js";
import type { TimeFilterOption, Agent } from "./types";

export const ONE_MINUTE_IN_MS = 60 * 1000;
export const ONE_HOUR_IN_MS = 60 * 60 * 1000;
export const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
export const ONE_WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;
export const ONE_MONTH_IN_MS = 30 * 24 * 60 * 60 * 1000;
export const ONE_YEAR_IN_MS = 365 * 24 * 60 * 60 * 1000;

export const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const pipelineData: ChartDataPoint[] = [
  { week: "W1", "Pipeline Value": 120000, "Forecast": 115000 },
  { week: "W2", "Pipeline Value": 135000, "Forecast": 128000 },
  { week: "W3", "Pipeline Value": 180000, "Forecast": 150000 },
  { week: "W4", "Pipeline Value": 160000, "Forecast": 160000 },
  { week: "W5", "Pipeline Value": 210000, "Forecast": 175000 },
  { week: "W6", "Pipeline Value": 200000, "Forecast": 185000 },
  { week: "W7", "Pipeline Value": 260000, "Forecast": 220000 },
  { week: "W8", "Pipeline Value": 270000, "Forecast": 240000 },
];

export const forecastData: ChartDataPoint[] = [
  { week: "W1", Forecast: 100000, Actual: 110000, confidence: 82 },
  { week: "W2", Forecast: 120000, Actual: 115000, confidence: 82 },
  { week: "W3", Forecast: 110000, Actual: 125000, confidence: 85 },
  { week: "W4", Forecast: 130000, Actual: 128000, confidence: 85 },
  { week: "W5", Forecast: 140000, Actual: 145000, confidence: 88 },
  { week: "W6", Forecast: 145000, Actual: 160000, confidence: 88 },
  { week: "W7", Forecast: 155000, Actual: 160000, confidence: 92 },
  { week: "W8", Forecast: 150000, Actual: 165000, confidence: 87 },
];

export const formatCurrency = (value: number) =>
  currency(value, { symbol: "£", precision: 0 }).format() + (value >= 1000 ? "K" : "");

export const agents: Agent[] = [
  {
    name: "Chloe",
    avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg",
    description: "Meeting optimization & scheduling",
    placeholder: "Ask Chloe to optimize meetings, reschedule no-shows, or boost attendance...",
  },
  {
    name: "Andy",
    avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    description: "Forecasting & pipeline insights",
    placeholder: "Ask Andy about pipeline health, forecast accuracy, or revenue risk...",
  },
  {
    name: "Taylor",
    avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg",
    description: "CRM hygiene & admin",
    placeholder: "Ask Taylor to fix CRM hygiene, remove duplicates, or log updates...",
  },
];

export interface CRMIssue {
  id: string;
  account: string;
  opportunity: string;
  owner: string;
  avatar: string;
  avatarColor: string;
  issue: string;
  issueDetected: string;
  aiSuggestion: string;
  priority: "High" | "Medium" | "Low";
  lastUpdated: string;
  impact: string;
  confidence: string;
}

export const crmIssues: CRMIssue[] = [
  {
    id: "1",
    account: "Acme Corp",
    opportunity: "Enterprise Deal",
    owner: "Sarah Johnson",
    avatar: "AC",
    avatarColor: "bg-blue-500",
    issue: "stale opportunity",
    issueDetected: "No activity in 30 days",
    aiSuggestion: "Draft re-engagement email",
    priority: "High",
    lastUpdated: "Sep 25, 2024",
    impact: "£75k revenue at risk",
    confidence: "High (92%)",
  },
  {
    id: "2",
    account: "TechFlow Inc",
    opportunity: "Mid-Market",
    owner: "David Chen",
    avatar: "TF",
    avatarColor: "bg-emerald-500",
    issue: "missing activity log",
    issueDetected: "Meeting not logged",
    aiSuggestion: "Auto-log from calendar",
    priority: "Medium",
    lastUpdated: "Oct 18, 2024",
    impact: "Incomplete activity history",
    confidence: "Medium (78%)",
  },
  {
    id: "3",
    account: "Global Systems",
    opportunity: "SMB",
    owner: "Mike Thompson",
    avatar: "GS",
    avatarColor: "bg-purple-500",
    issue: "missing pipeline stage",
    issueDetected: "Stage missing in pipeline",
    aiSuggestion: "Trigger follow-up sequence",
    priority: "Low",
    lastUpdated: "Oct 20, 2024",
    impact: "Forecast accuracy reduced",
    confidence: "Medium (72%)",
  },
  {
    id: "4",
    account: "Innovate Solutions",
    opportunity: "Enterprise",
    owner: "Sarah Johnson",
    avatar: "IS",
    avatarColor: "bg-orange-500",
    issue: "missing contact information",
    issueDetected: "Contact info incomplete",
    aiSuggestion: "Research and update contacts",
    priority: "Medium",
    lastUpdated: "Oct 15, 2024",
    impact: "Unable to engage decision makers",
    confidence: "High (85%)",
  },
];

export interface AISuggestion {
  id: string;
  title: string;
  description: string;
  confidence: number;
  action: string;
}

export interface RepPerformance {
  id: string;
  name: string;
  avatar: string;
  coldCalls: number;
  connected: number;
  conversionPercent: number;
  meetings: number;
  discoveryQuality: number;
  followUpScore: number;
  aiNotes: string;
}

export const TIME_FILTER_OPTIONS: TimeFilterOption[] = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
  { value: "6m", label: "Last 6 months", days: 180 },
  { value: "1y", label: "Last year", days: 365 },
];

