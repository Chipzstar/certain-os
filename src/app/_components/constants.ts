import type { Agent } from "./types";
import type { ChartDataPoint } from "~/lib/chartTypes";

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
  `£${(value / 1000).toFixed(0)}K`;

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

