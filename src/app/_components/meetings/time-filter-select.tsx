"use client";

import { RiCalendarLine } from "@remixicon/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { DAY_IN_MS } from "../constants";

export type TimeRange = "7d" | "30d" | "90d" | "6m" | "1y" | "custom";

export interface TimeFilterOption {
  value: TimeRange;
  label: string;
  days: number;
}

export const TIME_FILTER_OPTIONS: TimeFilterOption[] = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
  { value: "6m", label: "Last 6 months", days: 180 },
  { value: "1y", label: "Last year", days: 365 },
];

export function getDateRangeFromFilter(filter: TimeRange): { startDate: Date; endDate: Date } {
  const endDate = new Date();
  const option = TIME_FILTER_OPTIONS.find((opt) => opt.value === filter);
  
  if (!option) {
    // Default to 30 days
    return {
      startDate: new Date(endDate.getTime() - 30 * DAY_IN_MS),
      endDate,
    };
  }

  const startDate = new Date(endDate.getTime() - option.days * DAY_IN_MS);
  return { startDate, endDate };
}

interface TimeFilterSelectProps {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
}

export function TimeFilterSelect({ value, onChange }: TimeFilterSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]">
        <div className="flex items-center gap-2">
          <RiCalendarLine className="h-4 w-4 text-gray-500" />
          <SelectValue placeholder="Select period" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {TIME_FILTER_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

