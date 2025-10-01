"use client";

// Tremor Raw BarChart [v0.1.0]

import React from "react";
import {
  Bar,
  CartesianGrid,
  Label,
  LabelList,
  BarChart as RechartsBarChart,
  Legend as RechartsLegend,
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
  BarClickData,
  ActiveBar,
  RechartsPayloadItem,
  LegendPayloadItem,
  ShapeProps,
} from "~/lib/chartTypes";
import { cn } from "~/lib/utils";

//#region Tooltip
type PayloadItem = {
  category: string;
  value: number;
  index: string;
  color: AvailableChartColorsKeys;
  type?: string;
  payload: unknown;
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

//#region BarChart
type BaseEventProps = {
  eventType: "bar" | "category";
  categoryClicked: string;
  [key: string]: number | string;
};

type BarChartEventProps = BaseEventProps | null | undefined;

interface BarChartProps extends React.HTMLAttributes<HTMLDivElement> {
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
  onValueChange?: (value: BarChartEventProps) => void;
  enableLegendSlider?: boolean;
  tickGap?: number;
  barCategoryGap?: string | number;
  xAxisLabel?: string;
  yAxisLabel?: string;
  layout?: "vertical" | "horizontal";
  type?: "default" | "stacked" | "percent";
  legendPosition?: "left" | "center" | "right";
  showBarLabels?: boolean;
  barLabelKey?: string;
  barLabelFormatter?: (value: unknown) => React.ReactNode;
}

const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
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
      showLegend = true,
      autoMinValue = false,
      minValue,
      maxValue,
      allowDecimals = true,
      className,
      onValueChange,
      enableLegendSlider = false,
      barCategoryGap,
      tickGap = 5,
      xAxisLabel,
      yAxisLabel,
      layout = "horizontal",
      type = "default",
      legendPosition = "right",
      showBarLabels = false,
      barLabelKey,
      barLabelFormatter = (value: unknown) => String(value),
      ...other
    } = props;

    const [legendHeight, setLegendHeight] = React.useState(60);
    const [activeBar, setActiveBar] = React.useState<ActiveBar | undefined>(
      undefined,
    );
    const [activeLegend, setActiveLegend] = React.useState<string | undefined>(
      undefined,
    );
    const categoryColors = constructCategoryColors(categories, colors);

    const yAxisDomain = getYAxisDomain(autoMinValue, minValue, maxValue);
    const hasOnValueChange = !!onValueChange;
    const stacked = type === "stacked" || type === "percent";

    function onBarClick(
      barData: BarClickData,
      itemIndex: number,
      event: React.MouseEvent,
    ) {
      event.stopPropagation();

      if (!hasOnValueChange) return;
      
      const index = barData.index ?? itemIndex;
      const key = barData.key ?? String(itemIndex);
      
      if (
        (index === activeBar?.index && key === activeBar?.key) ||
        (hasOnValueChange && activeBar)
      ) {
        setActiveLegend(undefined);
        setActiveBar(undefined);
        onValueChange?.(null);
      } else {
        setActiveLegend(key);
        setActiveBar({
          index,
          key,
        });
        onValueChange?.({
          eventType: "bar",
          categoryClicked: key,
          ...barData.payload,
        });
      }
    }

    function onCategoryClick(dataKey: string) {
      if (!hasOnValueChange) return;
      if (dataKey === activeLegend && !activeBar) {
        setActiveLegend(undefined);
        onValueChange?.(null);
      } else {
        setActiveLegend(dataKey);
        onValueChange?.({
          eventType: "category",
          categoryClicked: dataKey,
        });
      }
      setActiveBar(undefined);
    }

    return (
      <div
        ref={forwardedRef}
        className={cn("h-80 w-full", className)}
        {...other}
      >
        <ResponsiveContainer>
          <RechartsBarChart
            data={data}
            onClick={
              hasOnValueChange && (activeLegend || activeBar)
                ? () => {
                    setActiveBar(undefined);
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
            stackOffset={type === "percent" ? "expand" : undefined}
            layout={layout}
            barCategoryGap={barCategoryGap}
          >
            {showGridLines ? (
              <CartesianGrid
                className={cn("stroke-gray-200 stroke-1 dark:stroke-gray-800")}
                horizontal={layout !== "vertical"}
                vertical={layout === "vertical"}
              />
            ) : null}
            <XAxis
              hide={!showXAxis}
              tick={{ transform: "translate(0, 6)" }}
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
              {...(layout !== "vertical"
                  ? {
                    dataKey: index,
                    interval: startEndOnly ? "preserveStartEnd" : intervalType,
                    ticks: startEndOnly
                      ? ([data[0]?.[index], data[data.length - 1]?.[index]].filter(
                          (v) => v != null,
                        ) as number[] | string[])
                      : undefined,
                  }
                : {
                    type: "number",
                    domain: yAxisDomain as AxisDomain,
                    tickFormatter: valueFormatter,
                    allowDecimals: allowDecimals,
                  })}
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
              fill=""
              stroke=""
              className={cn(
                // base
                "text-xs",
                // text fill
                "fill-gray-500 dark:fill-gray-500",
              )}
              tick={{ transform: "translate(-3, 0)" }}
              {...(layout !== "vertical"
                ? {
                    type: "number",
                    domain: yAxisDomain as AxisDomain,
                    tickFormatter:
                      type === "percent"
                        ? (value: number) => `${(value * 100).toFixed(0)}%`
                        : valueFormatter,
                    allowDecimals: allowDecimals,
                  }
                : {
                    dataKey: index,
                    type: "category",
                    interval: startEndOnly ? "preserveStartEnd" : intervalType,
                    ticks: startEndOnly
                      ? ([data[0]?.[index], data[data.length - 1]?.[index]].filter(
                          (v) => v != null,
                        ) as number[] | string[])
                      : undefined,
                  })}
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
              cursor={{ fill: "#d1d5db", opacity: "0.15" }}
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
            {showLegend ? (
              <RechartsLegend
                verticalAlign="top"
                height={legendHeight}
                content={({ payload }) =>
                  ChartLegend(
                    { payload: payload as LegendPayloadItem[] },
                    categoryColors,
                    setLegendHeight,
                    activeLegend,
                    hasOnValueChange
                      ? (clickedLegendItem: string) =>
                          onCategoryClick(clickedLegendItem)
                      : undefined,
                    enableLegendSlider,
                    legendPosition,
                  )
                }
              />
            ) : null}
            {categories.map((category, idx) => (
              <Bar
                className={cn(
                  getColorClassName(categoryColors.get(category) ?? "gray", "fill"),
                  onValueChange ? "cursor-pointer" : "",
                )}
                key={category}
                name={category}
                type="linear"
                dataKey={category}
                stackId={stacked ? "stack" : undefined}
                isAnimationActive={true}
                fill=""
                shape={(props: unknown) =>
                  renderShape(props as ShapeProps, activeBar, activeLegend, layout)
                }
                onClick={(data, index, event) => {
                  if (data && typeof data === 'object' && 'payload' in data) {
                    onBarClick(data as unknown as BarClickData, index, event);
                  }
                }}
              >
                {showBarLabels && barLabelKey && idx === categories.length - 1 && (
                  <LabelList
                    dataKey={barLabelKey}
                    position="top"
                    formatter={barLabelFormatter}
                    className="fill-gray-600 text-xs font-medium"
                  />
                )}
              </Bar>
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    );
  },
);

function renderShape(
  props: ShapeProps,
  activeBar: ActiveBar | undefined,
  activeLegend: string | undefined,
  layout: string,
) {
  const { fillOpacity, name } = props;
  let { x, width, y, height } = props;

  if (layout === "horizontal" && height < 0) {
    y += height;
    height = Math.abs(height);
  } else if (layout === "vertical" && width < 0) {
    x += width;
    width = Math.abs(width);
  }

  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      opacity={
        activeBar || (activeLegend && activeLegend !== name) ? 0.3 : fillOpacity
      }
    />
  );
}

//#region Legend

interface ChartLegendProps {
  payload?: LegendPayloadItem[];
}

type HasOnValueChange = (value: string) => void;

function ChartLegend(
  { payload }: ChartLegendProps,
  categoryColors: Map<string, AvailableChartColorsKeys>,
  setLegendHeight: React.Dispatch<React.SetStateAction<number>>,
  activeLegend: string | undefined,
  onClick?: HasOnValueChange,
  enableLegendSlider?: boolean,
  legendPosition?: "left" | "center" | "right",
) {
  const legendRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const calculateHeight = () => {
      const height = legendRef.current?.clientHeight ?? 60;
      setLegendHeight(height);
    };
    calculateHeight();
    window.addEventListener("resize", calculateHeight);
    return () => window.removeEventListener("resize", calculateHeight);
  }, [setLegendHeight]);

  const filteredPayload = payload?.filter((item) => item.type !== "none");

  const justifyContent = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  };

  return (
    <div
      ref={legendRef}
      className={cn(
        "flex",
        justifyContent[legendPosition ?? "right"],
        enableLegendSlider &&
          (filteredPayload?.length ?? 0) > 3 &&
          "overflow-auto",
      )}
    >
      <div
        className={cn(
          "flex flex-wrap",
          justifyContent[legendPosition ?? "right"],
          "gap-x-4 gap-y-2",
        )}
      >
        {filteredPayload?.map(({ value, dataKey }, index) => (
          <div
            key={`legend-item-${index}`}
            onClick={(e) => {
              e.stopPropagation();
              onClick?.(dataKey);
            }}
            className={cn(
              "group inline-flex items-center gap-1.5",
              onClick ? "cursor-pointer" : "cursor-default",
            )}
          >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-sm",
                  getColorClassName(categoryColors.get(dataKey) ?? "gray", "bg"),
                  activeLegend && activeLegend !== dataKey
                    ? "opacity-40"
                    : "opacity-100",
                )}
                aria-hidden={true}
              />
            <p
              className={cn(
                "text-xs whitespace-nowrap",
                "text-gray-700 dark:text-gray-300",
                activeLegend && activeLegend !== dataKey
                  ? "opacity-40"
                  : "opacity-100",
                onClick &&
                  "group-hover:text-gray-900 dark:group-hover:text-gray-50",
              )}
            >
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

BarChart.displayName = "BarChart";

export { BarChart, type BarChartProps };
