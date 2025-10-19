"use client";

import { RiCalendarLine } from "@remixicon/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { DAY_IN_MS, TIME_FILTER_OPTIONS } from "../lib/constants";
import type { TimeRange } from "~/lib/types";

export function getDateRangeFromFilter(filter: TimeRange): {
  startDate: Date;
  endDate: Date;
} {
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
      <SelectContent className="bg-white">
        {TIME_FILTER_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
