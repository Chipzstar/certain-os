// Tremor Raw cx [v0.0.0]

import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { TimeRange } from "./types";

// shadcn cn utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Tremor focusInput [v0.0.2]

export const focusInput = [
  // base
  "focus:ring-2",
  // ring color
  "focus:ring-blue-200 dark:focus:ring-blue-700/30",
  // border color
  "focus:border-blue-500 dark:focus:border-blue-700",
];

// Tremor Raw focusRing [v0.0.1]

export const focusRing = [
  // base
  "outline outline-offset-2 outline-0 focus-visible:outline-2",
  // outline color
  "outline-blue-500 dark:outline-blue-500",
];

// Tremor Raw hasErrorInput [v0.0.1]

export const hasErrorInput = [
  // base
  "ring-2",
  // border color
  "border-red-500 dark:border-red-700",
  // ring color
  "ring-red-200 dark:ring-red-700/30",
];

export function labelize(str: string) {
  const formatted = str
    .replace(/[_-]/g, ' ');
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

// Helper function to format time ago
export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

  if (diffInHours < 1) return "Just now";
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  if (diffInHours < 48) return "Yesterday";

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} days ago`;
}

// Helper function to calculate percentage change
export const calculatePercentageChange = (oldValue: number, newValue: number): { value: number; isPositive: boolean } => {
  if (oldValue === 0) {
    // If old value is 0 and new value is positive, show as 100% increase
    if (newValue > 0) {
      return { value: 100, isPositive: true };
    }
    // If both are 0, no change
    return { value: 0, isPositive: true };
  }
  
  const percentageChange = ((newValue - oldValue) / oldValue) * 100;
  return { 
    value: Math.abs(percentageChange), 
    isPositive: percentageChange >= 0 
  };
};
/**
 * Safe JSON parse helper that returns a default value on parse failure
 * @param jsonString - The JSON string to parse
 * @param defaultValue - The value to return if parsing fails
 * @param fieldName - Optional field name for error logging
 * @returns The parsed value or the default value
 */
export function safeJsonParse<T>(jsonString: string | null | undefined, defaultValue: T, fieldName?: string): T {
  if (!jsonString) {
    return defaultValue;
  }
  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error(`Failed to parse JSON for ${fieldName ?? "field"}:`, error instanceof Error ? error.message : String(error));
    return defaultValue;
  }
}

/**
 * Generate comparison subtitle text based on the selected time filter
 * Used across KPI sections to show dynamic comparison periods
 * @param timeFilter - The selected time range filter
 * @returns The formatted comparison text (e.g., "vs last 30 days")
 */
export function getComparisonSubtitle(timeFilter: TimeRange): string {
  const timeFilterMap: Record<TimeRange, string> = {
    "7d": "vs last 7 days",
    "30d": "vs last 30 days",
    "90d": "vs last 90 days",
    "6m": "vs last 6 months",
    "1y": "vs last year",
    "custom": "vs previous period",
  };

  return timeFilterMap[timeFilter];
}
/**
 * Safe timestamp parser - returns current date if invalid
 */
export function safeTimestamp(dateString?: string): Date {
  if (!dateString) return new Date();

  try {
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? new Date() : date;
  } catch {
    return new Date();
  }
}
