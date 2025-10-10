"use client";

import { useState } from "react";
import {
  RiCloseLine,
  RiSparklingLine,
} from "@remixicon/react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

interface ForecastKPIData {
  title: string;
  value: string;
  badgeText?: string;
  badgeVariant?: "success" | "warning" | "error";
  aiInsight: string;
  breakdownByStage: Array<{
    label: string;
    value: string;
    change: number;
  }>;
}

interface ForecastKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: ForecastKPIData | null;
}

export function ForecastKPIDrawer({ open, onOpenChange, data }: ForecastKPIDrawerProps) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!data) return null;

  const tabs = ["Overview", "Drivers", "History", "Compare"];

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
        <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="border-b bg-white p-6">
              <div className="mb-6 flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="mb-3 text-2xl font-semibold text-gray-900">{data.title}</h2>
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-bold text-gray-900">{data.value}</span>
                    {data.badgeText && (
                      <Badge
                        variant={data.badgeVariant ?? "success"}
                        className="text-sm"
                      >
                        {data.badgeText}
                      </Badge>
                    )}
                  </div>
                </div>
                <DrawerClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <RiCloseLine className="h-5 w-5" />
                  </Button>
                </DrawerClose>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab.toLowerCase())}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      activeTab === tab.toLowerCase()
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-6 p-6">
              {activeTab === "overview" && (
                <>
                  {/* AI Insights - Always first */}
                  <div className="rounded-lg bg-indigo-50/50 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <RiSparklingLine className="h-5 w-5 text-indigo-600" />
                      <h3 className="text-base font-semibold text-gray-900">
                        AI Insights
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-700">
                      {data.aiInsight}
                    </p>
                  </div>

                  {/* Breakdown by Stage */}
                  <div>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">
                      Breakdown by Stage
                    </h3>
                    <div className="space-y-3">
                      {data.breakdownByStage.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
                        >
                          <span className="text-sm font-medium text-gray-900">
                            {item.label}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-semibold text-gray-900">
                              {item.value}
                            </span>
                            <span
                              className={`text-sm font-semibold ${
                                item.change >= 0 ? "text-green-600" : "text-red-600"
                              }`}
                            >
                              {item.change >= 0 ? "+" : ""}
                              {item.change}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "drivers" && (
                <div className="rounded-lg bg-white p-6">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">Key Drivers</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Analyzing the key factors influencing {data.title.toLowerCase()}.
                  </p>
                  <div className="space-y-4">
                    <div className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">Deal Velocity</span>
                        <span className="text-sm font-semibold text-green-600">+18%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: "72%" }} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">Engagement Score</span>
                        <span className="text-sm font-semibold text-green-600">+12%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: "65%" }} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">Win Rate</span>
                        <span className="text-sm font-semibold text-red-600">-3%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: "58%" }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "history" && (
                <div className="rounded-lg bg-white p-6">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">Historical Trend</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Performance trend over the last 6 months.
                  </p>
                  <div className="space-y-3">
                    {[
                      { month: "October", value: data.value, change: 5 },
                      { month: "September", value: "£1.14M", change: 3 },
                      { month: "August", value: "£1.11M", change: -2 },
                      { month: "July", value: "£1.13M", change: 8 },
                      { month: "June", value: "£1.05M", change: 4 },
                      { month: "May", value: "£1.01M", change: 6 },
                    ].map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                      >
                        <span className="text-sm font-medium text-gray-900">{item.month}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                          <span
                            className={`text-sm font-semibold ${
                              item.change >= 0 ? "text-green-600" : "text-red-600"
                            }`}
                          >
                            {item.change >= 0 ? "+" : ""}
                            {item.change}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "compare" && (
                <div className="rounded-lg bg-white p-6">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">Compare Performance</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Compare against team average and top performer.
                  </p>
                  <div className="space-y-4">
                    <div className="rounded-lg border-2 border-indigo-200 bg-indigo-50/30 p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-gray-900">Your Performance</span>
                        <span className="text-lg font-bold text-indigo-600">{data.value}</span>
                      </div>
                      <p className="text-xs text-gray-600">Current metric</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">Team Average</span>
                        <span className="text-sm font-semibold text-gray-900">£1.05M</span>
                      </div>
                      <p className="text-xs text-gray-600">14% below your performance</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">Top Performer</span>
                        <span className="text-sm font-semibold text-gray-900">£1.42M</span>
                      </div>
                      <p className="text-xs text-gray-600">18% above your performance</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
  );
}
