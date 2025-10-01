// Comprehensive type definitions for chart components

import type { AvailableChartColorsKeys } from "./chartUtils";

// Base chart data structure
export type ChartDataPoint = Record<string, string | number | null | undefined>;

// Recharts event types
export interface DotClickData {
  cx?: number;
  cy?: number;
  stroke?: string;
  strokeLinecap?: "inherit" | "round" | "butt" | "square";
  strokeLinejoin?: "inherit" | "round" | "miter" | "bevel";
  strokeWidth?: number;
  dataKey: string | number;
  index: number;
  payload: ChartDataPoint;
  value?: number;
}

export interface BarClickData {
  index: number;
  key: string;
  payload: ChartDataPoint;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
}

export interface ShapeProps {
  x: number;
  y: number;
  width: number;
  height: number;
  fillOpacity?: number;
  name: string;
  payload: ChartDataPoint;
  value: number | null;
  cx?: number;
  cy?: number;
  stroke?: string;
  strokeLinecap?: string;
  strokeLinejoin?: string;
  strokeWidth?: number;
  dataKey?: string;
  index?: number;
}

export interface ActiveDot {
  index: number;
  dataKey: string;
}

export interface ActiveBar {
  index: number;
  key: string;
}

// Tooltip payload from Recharts
export interface RechartsPayloadItem {
  dataKey: string;
  value: number;
  payload: ChartDataPoint;
  type?: string;
  color?: string;
  name?: string;
}

// Legend payload from Recharts
export interface LegendPayloadItem {
  value: string;
  dataKey: string;
  type?: string;
  color?: string;
}

