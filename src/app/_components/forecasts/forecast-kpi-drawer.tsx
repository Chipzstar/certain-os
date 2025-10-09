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
import { Progress } from "~/components/ui/progress";
import { AIWorkflowDialog } from "../modals/AIWorkflowDialog";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { AssignToRepDialog } from "../modals/assign-to-rep-dialog";

interface RiskCategory {
  label: string;
  subtitle: string;
  value: string;
  borderColor: string;
  textColor: string;
}

interface AIRecommendation {
  text: string;
}

interface QuarterProgress {
  quarter: string;
  percentage: number;
  targetText: string;
}

interface RevenueByStage {
  label: string;
  value: string;
  valueColor: string;
}

interface TopOpportunity {
  label: string;
  subtitle: string;
  value: string;
  borderColor: string;
  valueColor: string;
}

interface ForecastKPIData {
  title: string;
  value: string;
  badgeText?: string;
  badgeVariant?: "success" | "warning" | "error";
  aiInsight?: string;
  quarterProgress?: QuarterProgress;
  revenueByStage?: RevenueByStage[];
  topOpportunities?: TopOpportunity[];
  breakdownByStage?: Array<{
    label: string;
    value: string;
    change: number;
  }>;
  riskCategories?: RiskCategory[];
  aiRecommendations?: AIRecommendation[];
  actionButtons?: {
    primary: string;
    secondary: string[];
  };
}

interface ForecastKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: ForecastKPIData | null;
}

export function ForecastKPIDrawer({ open, onOpenChange, data }: ForecastKPIDrawerProps) {
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  if (!data) return null;

  const tabs = ["Overview", "Drivers", "History", "Compare"];

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
      />
      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="Export Forecast Data"
        dataType="forecast"
      />
      <AssignToRepDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
      />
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
              {/* Quarter Progress */}
              {data.quarterProgress && (
                <div className="rounded-lg bg-emerald-50/50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">
                      {data.quarterProgress.quarter} Progress
                    </h3>
                    <span className="text-sm text-gray-600">
                      {data.quarterProgress.targetText}
                    </span>
                  </div>
                  <Progress 
                    value={data.quarterProgress.percentage} 
                    className="h-3 bg-gray-200 [&>div]:bg-emerald-500"
                  />
                </div>
              )}

              {/* Revenue by Stage */}
              {data.revenueByStage && (
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Revenue by Stage
                  </h3>
                  <div className="space-y-3">
                    {data.revenueByStage.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
                      >
                        <span className="text-sm font-medium text-gray-900">
                          {item.label}
                        </span>
                        <span className={`text-lg font-semibold ${item.valueColor}`}>
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Opportunities */}
              {data.topOpportunities && (
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Top Opportunities
                  </h3>
                  <div className="space-y-3">
                    {data.topOpportunities.map((item, index) => (
                      <div
                        key={index}
                        className={`rounded-lg border-l-4 ${item.borderColor} bg-white p-4`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="mb-1 text-sm font-semibold text-gray-900">
                              {item.label}
                            </h4>
                            <p className="text-sm text-gray-500">{item.subtitle}</p>
                          </div>
                          <span className={`text-lg font-semibold ${item.valueColor}`}>
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Insights */}
              {data.aiInsight && !data.aiRecommendations && (
                <div className="rounded-lg  bg-indigo-50/50 p-4">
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
              )}

              {/* Risk Categories */}
              {data.riskCategories && (
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Risk Categories
                  </h3>
                  <div className="space-y-3">
                    {data.riskCategories.map((item, index) => (
                      <div
                        key={index}
                        className={`rounded-lg border-l-4 ${item.borderColor} bg-white p-4`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="mb-1 text-sm font-semibold text-gray-900">
                              {item.label}
                            </h4>
                            <p className="text-sm text-gray-500">{item.subtitle}</p>
                          </div>
                          <span className={`text-lg font-semibold ${item.textColor}`}>
                            {item.value}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Recommendations */}
              {data.aiRecommendations && (
                <div className="rounded-lg  bg-indigo-50/50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <RiSparklingLine className="h-5 w-5 text-indigo-600" />
                    <h3 className="text-base font-semibold text-gray-900">
                      AI Recommendations
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {data.aiRecommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                        <span>{recommendation.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Breakdown by Stage */}
              {data.breakdownByStage && (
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
                        <span
                          className={`text-sm font-semibold ${
                            item.change >= 0 ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {item.change >= 0 ? "+" : ""}
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="border-t bg-white p-6">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  className="flex items-center justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
                  size="lg"
                  onClick={() => setWorkflowDialogOpen(true)}
                >
                  {data.actionButtons?.primary ?? "Execute AI Action"}
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  {data.actionButtons?.secondary ? (
                    data.actionButtons.secondary.map((button, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="flex items-center justify-center gap-2"
                        size="default"
                        onClick={() => {
                          if (button.toLowerCase().includes("assign")) {
                            setAssignDialogOpen(true);
                          } else if (button.toLowerCase().includes("export")) {
                            setExportDialogOpen(true);
                          }
                        }}
                      >
                        {button}
                      </Button>
                    ))
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        className="flex items-center justify-center gap-2"
                        size="default"
                        onClick={() => setAssignDialogOpen(true)}
                      >
                        Assign to Rep
                      </Button>
                      <Button
                        variant="outline"
                        className="flex items-center justify-center gap-2"
                        size="default"
                        onClick={() => setExportDialogOpen(true)}
                      >
                        Export
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

