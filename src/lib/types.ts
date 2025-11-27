import type { RouterOutputs } from "~/trpc/react";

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

