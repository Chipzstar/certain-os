import type { Agent } from "./types";
import type { ChartDataPoint } from "~/lib/chartTypes";

export const pipelineData: ChartDataPoint[] = [
  { week: "Week 1", "Pipeline Value": 120000, "Forecast": 115000 },
  { week: "Week 2", "Pipeline Value": 135000, "Forecast": 128000 },
  { week: "Week 3", "Pipeline Value": 142000, "Forecast": 138000 },
  { week: "Week 4", "Pipeline Value": 158000, "Forecast": 145000 },
];

export const forecastData: ChartDataPoint[] = [
  { month: "Oct", Committed: 180000, "Best Case": 210000, Pipeline: 150000 },
  { month: "Nov", Committed: 195000, "Best Case": 225000, Pipeline: 165000 },
  { month: "Dec", Committed: 220000, "Best Case": 250000, Pipeline: 180000 },
  { month: "Jan", Committed: 240000, "Best Case": 280000, Pipeline: 200000 },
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

