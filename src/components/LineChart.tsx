"use client";

// Tremor Raw LineChart [v0.1.0]

import React from "react";
import {
  CartesianGrid,
  Dot,
  Label,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AxisDomain } from "recharts/types/util/types";

import {
  AvailableChartColors,
  type AvailableChartColorsKeys,
  constructCategoryColors,
  getColorClassName,
  getYAxisDomain,
} from "~/lib/chartUtils";
import type {
  ChartDataPoint,
  DotClickData,
  ActiveDot,
  RechartsPayloadItem,
} from "~/lib/chartTypes";
import { cn } from "~/lib/utils";

//#region Tooltip
type PayloadItem = {
  category: string;
  value: number;
  index: string;
  color: AvailableChartColorsKeys;
  type?: string;
  payload: ChartDataPoint;
};

interface ChartTooltipProps {
  active: boolean | undefined;
  payload: PayloadItem[];
  label: string;
  valueFormatter: (value: number) => string;
}

const ChartTooltip = ({
  active,
  payload,
  label,
  valueFormatter,
}: ChartTooltipProps) => {
  if (active && payload?.length) {
    return (
      <div
        className={cn(
          // base
          "rounded-md border text-sm shadow-md",
          // border color
          "border-gray-200 dark:border-gray-800",
          // background color
          "bg-white dark:bg-gray-950",
        )}
      >
        <div className={cn("border-b border-inherit px-4 py-2")}>
          <p
            className={cn(
              // text color
              "font-medium text-gray-900 dark:text-gray-50",
            )}
          >
            {label}
          </p>
        </div>

        <div className={cn("space-y-1 px-4 py-2")}>
          {payload.map(({ value, category, color }, index) => (
            <div
              key={`id-${index}`}
              className="flex items-center justify-between space-x-8"
            >
              <div className="flex items-center space-x-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 shrink-0 rounded-sm",
                    getColorClassName(color, "bg"),
                  )}
                />
                <p
                  className={cn(
                    // text color
                    "text-right whitespace-nowrap text-gray-700 dark:text-gray-300",
                  )}
                >
                  {category}
                </p>
              </div>
              <p
                className={cn(
                  // text color
                  "text-right font-medium whitespace-nowrap text-gray-900 tabular-nums dark:text-gray-50",
                )}
              >
                {valueFormatter(value)}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

//#region LineChart
type BaseEventProps = {
  eventType: "dot" | "category";
  categoryClicked: string;
  [key: string]: number | string;
};

type LineChartEventProps = BaseEventProps | null | undefined;

interface LineChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDataPoint[];
  index: string;
  categories: string[];
  colors?: AvailableChartColorsKeys[];
  valueFormatter?: (value: number) => string;
  startEndOnly?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showGridLines?: boolean;
  yAxisWidth?: number;
  intervalType?: "preserveStartEnd" | "equidistantPreserveStart";
  showTooltip?: boolean;
  showLegend?: boolean;
  autoMinValue?: boolean;
  minValue?: number;
  maxValue?: number;
  allowDecimals?: boolean;
  onValueChange?: (value: LineChartEventProps) => void;
  enableLegendSlider?: boolean;
  tickGap?: number;
  connectNulls?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

const LineChart = React.forwardRef<HTMLDivElement, LineChartProps>(
  (props, forwardedRef) => {
    const {
      data = [],
      categories = [],
      index,
      colors = AvailableChartColors,
      valueFormatter = (value: number) => value.toString(),
      startEndOnly = false,
      showXAxis = true,
      showYAxis = true,
      showGridLines = true,
      yAxisWidth = 56,
      intervalType = "equidistantPreserveStart",
      autoMinValue = false,
      minValue,
      maxValue,
      allowDecimals = true,
      connectNulls = false,
      className,
      onValueChange,
      tickGap = 5,
      xAxisLabel,
      yAxisLabel,
      ...other
    } = props;

    const [activeDot, setActiveDot] = React.useState<ActiveDot | undefined>(
      undefined,
    );
    const [activeLegend, setActiveLegend] = React.useState<string | undefined>(
      undefined,
    );
    const categoryColors = constructCategoryColors(categories, colors);

    const yAxisDomain = getYAxisDomain(autoMinValue, minValue, maxValue);
    const hasOnValueChange = !!onValueChange;

    function onDotClick(itemData: DotClickData, event: React.MouseEvent) {
      event.stopPropagation();

      if (!hasOnValueChange) return;
      if (
        (itemData.index === activeDot?.index &&
          itemData.dataKey === activeDot?.dataKey) ||
        (hasOnValueChange && activeDot)
      ) {
        setActiveDot(undefined);
        onValueChange?.(null);
      } else {
        setActiveDot({
          index: itemData.index,
          dataKey: String(itemData.dataKey),
        });
        onValueChange?.({
          eventType: "dot",
          categoryClicked: String(itemData.dataKey),
          ...itemData.payload,
        });
      }
    }

    return (
      <div
        ref={forwardedRef}
        className={cn("h-80 w-full", className)}
        {...other}
      >
        <ResponsiveContainer>
          <RechartsLineChart
            data={data}
            onClick={
              hasOnValueChange && (activeLegend || activeDot)
                ? () => {
                    setActiveDot(undefined);
                    setActiveLegend(undefined);
                    onValueChange?.(null);
                  }
                : undefined
            }
            margin={{
              bottom: xAxisLabel ? 30 : undefined,
              left: yAxisLabel ? 20 : undefined,
              right: yAxisLabel ? 5 : undefined,
              top: 5,
            }}
          >
            {showGridLines ? (
              <CartesianGrid
                className={cn("stroke-gray-200 stroke-1 dark:stroke-gray-800")}
                horizontal={true}
                vertical={false}
              />
            ) : null}
            <XAxis
              hide={!showXAxis}
              dataKey={index}
              interval={startEndOnly ? "preserveStartEnd" : intervalType}
              tick={{ transform: "translate(0, 6)" }}
              ticks={
                startEndOnly
                  ? ([data[0]?.[index], data[data.length - 1]?.[index]].filter(
                      (v) => v != null,
                    ) as number[] | string[])
                  : undefined
              }
              fill=""
              stroke=""
              className={cn(
                // base
                "text-xs",
                // text fill
                "fill-gray-500 dark:fill-gray-500",
              )}
              tickLine={false}
              axisLine={false}
              minTickGap={tickGap}
            >
              {xAxisLabel && (
                <Label
                  position="insideBottom"
                  offset={-20}
                  className="fill-gray-800 text-sm font-medium dark:fill-gray-200"
                >
                  {xAxisLabel}
                </Label>
              )}
            </XAxis>
            <YAxis
              width={yAxisWidth}
              hide={!showYAxis}
              axisLine={false}
              tickLine={false}
              type="number"
              domain={yAxisDomain as AxisDomain}
              tick={{ transform: "translate(-3, 0)" }}
              fill=""
              stroke=""
              className={cn(
                // base
                "text-xs",
                // text fill
                "fill-gray-500 dark:fill-gray-500",
              )}
              tickFormatter={valueFormatter}
              allowDecimals={allowDecimals}
            >
              {yAxisLabel && (
                <Label
                  position="insideLeft"
                  style={{ textAnchor: "middle" }}
                  angle={-90}
                  offset={-15}
                  className="fill-gray-800 text-sm font-medium dark:fill-gray-200"
                >
                  {yAxisLabel}
                </Label>
              )}
            </YAxis>
            <Tooltip
              wrapperStyle={{ outline: "none" }}
              isAnimationActive={true}
              animationDuration={100}
              cursor={{ stroke: "#d1d5db", strokeWidth: 1 }}
              offset={20}
              position={{ y: 0 }}
              content={({ active, payload, label }) => (
                <ChartTooltip
                  active={active}
                  payload={
                    payload?.map((payloadItem: RechartsPayloadItem) => ({
                      category: payloadItem.dataKey,
                      value: payloadItem.value,
                      index: String(payloadItem.payload[index] ?? ""),
                      color: categoryColors.get(payloadItem.dataKey) ?? "gray",
                      type: payloadItem.type,
                      payload: payloadItem.payload,
                    })) ?? []
                  }
                  label={String(label ?? "")}
                  valueFormatter={valueFormatter}
                />
              )}
            />
            {categories.map((category) => (
              <Line
                className={cn(
                  getColorClassName(
                    categoryColors.get(category) ?? "gray",
                    "stroke",
                  ),
                )}
                strokeOpacity={
                  activeDot || (activeLegend && activeLegend !== category)
                    ? 0.3
                    : 1
                }
                activeDot={(props: unknown) => {
                  const dotProps = props as DotClickData;
                  const {
                    cx = 0,
                    cy = 0,
                    stroke = "",
                    strokeLinecap = "round",
                    strokeLinejoin = "round",
                    strokeWidth = 2,
                    dataKey,
                  } = dotProps;
                  return (
                    <Dot
                      className={cn(
                        "stroke-white dark:stroke-gray-950",
                        onValueChange ? "cursor-pointer" : "",
                        getColorClassName(
                          categoryColors.get(String(dataKey)) ?? "gray",
                          "fill",
                        ),
                      )}
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill=""
                      stroke={stroke}
                      strokeLinecap={
                        strokeLinecap as "round" | "butt" | "square"
                      }
                      strokeLinejoin={
                        strokeLinejoin as "round" | "miter" | "bevel"
                      }
                      strokeWidth={strokeWidth}
                      onClick={(_, event) => onDotClick(dotProps, event)}
                    />
                  );
                }}
                dot={(props: unknown) => {
                  const dotProps = props as DotClickData;
                  const {
                    stroke = "",
                    strokeLinecap = "round",
                    strokeLinejoin = "round",
                    strokeWidth = 2,
                    cx = 0,
                    cy = 0,
                    dataKey,
                    index: itemIndex,
                  } = dotProps;

                  if (
                    (hasOnValueChange || activeDot || activeLegend) &&
                    !(
                      activeDot?.index === itemIndex &&
                      activeDot?.dataKey === String(dataKey)
                    )
                  ) {
                    return <React.Fragment key={itemIndex}></React.Fragment>;
                  }

                  return (
                    <Dot
                      key={itemIndex}
                      cx={cx}
                      cy={cy}
                      r={5}
                      stroke={stroke}
                      fill=""
                      strokeLinecap={
                        strokeLinecap as "round" | "butt" | "square"
                      }
                      strokeLinejoin={
                        strokeLinejoin as "round" | "miter" | "bevel"
                      }
                      strokeWidth={strokeWidth}
                      className={cn(
                        "stroke-white dark:stroke-gray-950",
                        onValueChange ? "cursor-pointer" : "",
                        getColorClassName(
                          categoryColors.get(String(dataKey)) ?? "gray",
                          "fill",
                        ),
                      )}
                    />
                  );
                }}
                key={category}
                name={category}
                type="linear"
                dataKey={category}
                stroke=""
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                isAnimationActive={true}
                animationDuration={900}
                connectNulls={connectNulls}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    );
  },
);

LineChart.displayName = "LineChart";

export { LineChart, type LineChartProps };
