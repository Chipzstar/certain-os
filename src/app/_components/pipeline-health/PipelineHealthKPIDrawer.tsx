"use client";

import { useState } from "react";
import {
  RiArrowUpLine,
  RiArrowDownLine,
  RiSparklingLine,
  RiContrastDropLine,
  RiUserAddLine,
  RiTeamLine,
  RiDownloadLine,
  RiMailLine,
} from "@remixicon/react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";
import { AIWorkflowDialog, type WorkflowContext } from "../modals/ai-workflow-dialog";
import { AssignToRepDialog } from "../modals/assign-to-rep-dialog";
import { NotifyTeamDialog } from "../modals/notify-team-dialog";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { DraftEmailDialog } from "../modals/draft-email-dialog";

interface KPIData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  subtitle: string;
  trend: {
    description: string;
  };
  aiInsights: string;
}

interface PipelineHealthKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: KPIData | null;
}

export function PipelineHealthKPIDrawer({
  open,
  onOpenChange,
  data,
}: PipelineHealthKPIDrawerProps) {
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [draftEmailDialogOpen, setDraftEmailDialogOpen] = useState(false);

  if (!data) return null;

  // Build context for the AI workflow dialog based on pipeline health KPI data
  const workflowContext: WorkflowContext = {
    currentState: `Pipeline Health - ${data.title}: ${data.value} (${data.change} ${data.changeType}). ${data.aiInsights}`,
    historicalPerformance: [
      { metric: "Current Value:", value: data.value },
      { metric: "30-Day Change:", value: data.change },
      { metric: "Trend:", value: data.trend.description },
      { metric: "Health Status:", value: data.changeType === "positive" ? "Healthy" : data.changeType === "negative" ? "Needs Attention" : "Stable" }
    ],
    executionSteps: [
      `Analyze pipeline health for ${data.title.toLowerCase()}`,
      `Identify bottlenecks and risk factors`,
      `Generate action plans for deal progression`,
      `Assign follow-up tasks to appropriate reps`
    ],
    workflowSummary: `Execute AI-driven pipeline optimization for ${data.title.toLowerCase()}. Focus on improving deal velocity and reducing pipeline risks.`
  };

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={`Pipeline Health: ${data.title}`}
        workflowDescription={`AI-powered optimization for ${data.title.toLowerCase()}`}
        context={workflowContext}
      />
      <AssignToRepDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
      />
      <NotifyTeamDialog
        open={notifyDialogOpen}
        onOpenChange={setNotifyDialogOpen}
      />
      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
      />
      <DraftEmailDialog
        open={draftEmailDialogOpen}
        onOpenChange={setDraftEmailDialogOpen}
      />
      <Drawer open={open} onOpenChange={onOpenChange} direction="right">
        <DrawerContent direction="right" className="overflow-y-auto">
          <div className="flex h-full flex-col">
            {/* Header */}
            <DrawerHeader className="border-b p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <DrawerTitle className="mb-4 text-2xl font-semibold">{data.title}</DrawerTitle>
                  <div className="flex items-end gap-4">
                    <span className="text-5xl font-bold">{data.value}</span>
                    {data.changeType !== "neutral" && (
                      <div
                        className={`mb-2 flex items-center text-lg font-semibold ${
                          data.changeType === "positive"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {data.changeType === "positive" ? (
                          <RiArrowUpLine className="mr-1 h-5 w-5" />
                        ) : (
                          <RiArrowDownLine className="mr-1 h-5 w-5" />
                        )}
                        <span>{data.change}</span>
                      </div>
                    )}
                    {data.changeType === "neutral" && (
                      <div className="mb-2 flex items-center text-lg font-semibold text-gray-500">
                        <span>{data.change}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </DrawerHeader>

            {/* Content */}
            <div className="flex-1 space-y-6 p-6">
              {/* 30-Day Trend */}
              <section>
                <h3 className="mb-3 text-lg font-semibold">30-Day Trend</h3>
                <div className="rounded-lg bg-gray-50 p-4">
                  <div className="mb-3 flex items-center justify-center text-gray-400">
                    <RiContrastDropLine className="h-12 w-12" />
                  </div>
                  <p className="text-center text-sm text-gray-600">
                    {data.trend.description}
                  </p>
                </div>
              </section>

              {/* AI Insights */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <RiSparklingLine className="h-5 w-5 text-purple-600" />
                  <h3 className="text-lg font-semibold">AI Insights</h3>
                </div>
                <div className="rounded-lg bg-purple-50 p-4">
                  <p className="text-sm leading-relaxed text-gray-700">
                    {data.aiInsights}
                  </p>
                </div>
              </section>

              {/* Filters & Analysis */}
              <section>
                <h3 className="mb-4 text-lg font-semibold">
                  Filters & Analysis
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm text-gray-600">
                      Time Period
                    </label>
                    <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm">
                      <option>Last 30 days</option>
                      <option>Last 60 days</option>
                      <option>Last 90 days</option>
                      <option>This quarter</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-gray-600">
                      Team Segment
                    </label>
                    <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm">
                      <option>All Teams</option>
                      <option>Enterprise Sales</option>
                      <option>Mid-Market</option>
                      <option>SMB</option>
                    </select>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer Actions */}
            <div className="border-t p-6">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  className="flex items-center justify-center gap-2 bg-purple-600 text-white hover:bg-purple-700"
                  size="lg"
                  onClick={() => setWorkflowDialogOpen(true)}
                >
                  <RiSparklingLine className="h-4 w-4" />
                  Execute AI Action
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="flex items-center justify-center gap-2"
                    size="sm"
                    onClick={() => setAssignDialogOpen(true)}
                  >
                    <RiUserAddLine className="h-4 w-4" />
                    Assign to Rep
                  </Button>
                  <Button
                    variant="outline"
                    className="flex items-center justify-center gap-2"
                    size="sm"
                    onClick={() => setNotifyDialogOpen(true)}
                  >
                    <RiTeamLine className="h-4 w-4" />
                    Notify Team
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="flex items-center justify-center gap-2"
                    size="sm"
                    onClick={() => setExportDialogOpen(true)}
                  >
                    <RiDownloadLine className="h-4 w-4" />
                    Export Data
                  </Button>
                  <Button
                    variant="outline"
                    className="flex items-center justify-center gap-2"
                    size="sm"
                    onClick={() => setDraftEmailDialogOpen(true)}
                  >
                    <RiMailLine className="h-4 w-4" />
                    AI-Draft Email
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

