"use client";

import { RiCloseLine, RiPlayFill } from "@remixicon/react";
import { WandSparklesIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";

export interface WorkflowContext {
  currentState?: string;
  historicalPerformance?: {
    metric: string;
    value: string;
  }[];
  executionSteps?: string[];
  workflowSummary?: string;
}

interface AIWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflowTitle?: string;
  workflowDescription?: string;
  context?: WorkflowContext;
}

export function AIWorkflowDialog({
  open,
  onOpenChange,
  workflowTitle = "Optimize Discovery → SQL Conversion",
  workflowDescription = "AI-powered workflow execution",
  context,
}: AIWorkflowDialogProps) {
  function handleExecute() {
    // Handle workflow execution
    console.log("Executing workflow...");
    onOpenChange(false);
  }

  // Default context values
  const defaultContext: WorkflowContext = {
    currentState: "AI has analyzed your CRM data and identified optimization opportunities based on historical patterns and current performance metrics.",
    historicalPerformance: [
      { metric: "Last 30 days:", value: "+12.5% improvement" },
      { metric: "Success rate:", value: "87%" },
      { metric: "Similar workflows:", value: "23 executed" },
    ],
    executionSteps: [
      "Analyzing conversion patterns",
      "Identifying improvement opportunities",
      "Generating optimization workflow",
    ],
    workflowSummary: "Implement 35+ minute call framework and advanced qualification criteria",
  };

  const effectiveContext = context ?? defaultContext;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl p-0 gap-0 [&>button]:hidden">
        {/* Header */}
        <DialogHeader className="bg-indigo-600 p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/20">
              <WandSparklesIcon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-2xl font-semibold text-white">
                {workflowTitle}
              </DialogTitle>
              <p className="mt-1 text-indigo-100">{workflowDescription}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-white hover:bg-white/20 hover:text-white"
              onClick={() => onOpenChange(false)}
            >
              <RiCloseLine className="h-6 w-6" />
            </Button>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="grid grid-cols-2 divide-x">
          {/* Left Column: Context & Analysis */}
          <div className="p-8">
            <h3 className="mb-6 text-xl font-semibold text-gray-900">
              Context & Analysis
            </h3>

            {/* Current State */}
            <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
              <h4 className="mb-3 text-lg font-semibold text-gray-900">
                Current State
              </h4>
              <p className="text-sm leading-relaxed text-gray-600">
                {effectiveContext.currentState}
              </p>
            </div>

            {/* Historical Performance */}
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <h4 className="mb-4 text-lg font-semibold text-gray-900">
                Historical Performance
              </h4>
              <div className="space-y-3">
                {effectiveContext.historicalPerformance?.map((item, index) => {
                  const isSuccessRate = item.metric.toLowerCase().includes("success");
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.metric}</span>
                      <span className={`text-sm font-semibold ${isSuccessRate ? "text-green-600" : "text-gray-900"}`}>
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: AI Execution Plan */}
          <div className="p-8">
            <h3 className="mb-6 text-xl font-semibold text-gray-900">
              AI Execution Plan
            </h3>

            {/* Steps */}
            <div className="mb-6 space-y-4">
              {effectiveContext.executionSteps?.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                    {index + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-base font-medium text-gray-900">
                      {step}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Workflow Summary */}
            <div className="rounded-lg bg-indigo-50 p-6">
              <h4 className="mb-3 text-base font-semibold text-gray-900">
                Workflow Summary
              </h4>
              <p className="text-sm leading-relaxed text-gray-600">
                {effectiveContext.workflowSummary}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t bg-gray-50 px-8 py-4">
          <p className="text-sm text-gray-600">Ready to execute</p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              size="lg"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExecute}
              className="bg-indigo-600 hover:bg-indigo-700"
              size="lg"
            >
              <RiPlayFill className="h-5 w-5" />
              Execute Workflow
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

