"use client";

import { RiSparklingLine, RiCloseLine } from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

interface HygieneIssue {
  id: string;
  status: "open" | "review" | "ghost" | "resolved" | "archived";
  issue: string;
  type: string;
  owner: string;
  valueImpact: string;
  primaryAction: string;
  secondaryAction: string;
}

interface ActionDetails {
  title: string;
  description: string;
  aiSuggestion: string;
  confidence: string;
  impact?: string;
  details?: string[];
}

interface HygieneActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  issue: HygieneIssue | null;
  actionType: "primary" | "secondary" | null;
  onConfirm: () => void;
  onReject: () => void;
  onArchive: () => void;
}

function getActionDetails(
  issue: HygieneIssue | null,
  actionType: "primary" | "secondary" | null
): ActionDetails | null {
  if (!issue || !actionType) return null;

  const isPrimary = actionType === "primary";
  const action = isPrimary ? issue.primaryAction : issue.secondaryAction;

  switch (action) {
    case "Fix":
      return {
        title: `Fix: ${issue.issue}`,
        description: `The AI will automatically update the missing field for this ${issue.type.toLowerCase()}.`,
        aiSuggestion: "Schedule a follow-up call within the next 3 business days",
        confidence: "95%",
        impact: issue.valueImpact,
        details: [
          "AI will add suggested next step to the opportunity",
          "Owner will be notified of the update",
          "A calendar reminder will be set for 3 days from now",
        ],
      };
    case "Merge":
      return {
        title: `Merge: ${issue.issue}`,
        description: `The AI will merge this duplicate ${issue.type.toLowerCase()} with the existing entry.`,
        aiSuggestion: "Merge with existing contact and preserve most recent data",
        confidence: "88%",
        details: [
          "Duplicate entry will be marked as merged",
          "All data fields will be consolidated",
          "Activity history will be preserved",
          "Owner will be notified of the merge",
        ],
      };
    case "Close":
      return {
        title: `Close: ${issue.issue}`,
        description: `The AI will close this ghost deal and update the pipeline.`,
        aiSuggestion: "Close opportunity as 'Lost - No Response'",
        confidence: "92%",
        impact: issue.valueImpact,
        details: [
          "Opportunity will be marked as closed/lost",
          "Reason will be set to 'No Response'",
          "Owner will receive a notification",
          "Pipeline forecasts will be updated",
        ],
      };
    case "Update":
      return {
        title: `Update: ${issue.issue}`,
        description: `The AI will automatically update the missing field for this ${issue.type.toLowerCase()}.`,
        aiSuggestion: "Set industry to 'Technology - Software' based on company data",
        confidence: "87%",
        details: [
          "Industry field will be populated",
          "Data sourced from company website and LinkedIn",
          "Owner will be notified of the update",
        ],
      };
    case "Assign":
      return {
        title: `Assign: ${issue.issue}`,
        description: `Assign this issue to a team member for manual review.`,
        aiSuggestion: `Assign to ${issue.owner} for review`,
        confidence: "N/A",
        details: [
          "Issue will be assigned to the selected team member",
          "They will receive an email notification",
          "Task will appear in their to-do list",
        ],
      };
    case "Review":
      return {
        title: `Review: ${issue.issue}`,
        description: `Flag this ${issue.type.toLowerCase()} for manual review before taking action.`,
        aiSuggestion: "Manual review recommended due to data complexity",
        confidence: "N/A",
        details: [
          "Issue will be marked for review",
          "Current owner will be notified",
          "All conflicting data will be highlighted",
        ],
      };
    case "Escalate":
      return {
        title: `Escalate: ${issue.issue}`,
        description: `Escalate this issue to sales management for immediate attention.`,
        aiSuggestion: `Escalate to sales manager due to high value impact`,
        confidence: "N/A",
        impact: issue.valueImpact,
        details: [
          "Issue will be escalated to management",
          "Sales manager will receive priority notification",
          "Deal review meeting may be scheduled",
        ],
      };
    case "Ignore":
      return {
        title: `Ignore: ${issue.issue}`,
        description: `Mark this issue as acceptable and remove from the hygiene report.`,
        aiSuggestion: "Field not critical for this account type",
        confidence: "N/A",
        details: [
          "Issue will be removed from active list",
          "No further notifications will be sent",
          "Can be restored from archived items if needed",
        ],
      };
    default:
      return null;
  }
}

export function HygieneActionDialog({
  open,
  onOpenChange,
  issue,
  actionType,
  onConfirm,
  onReject,
  onArchive,
}: HygieneActionDialogProps) {
  const actionDetails = getActionDetails(issue, actionType);

  if (!actionDetails || !issue) return null;

  const showImpact = actionDetails.impact && actionDetails.impact !== "No value impact";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-xl font-semibold text-gray-900">
                {actionDetails.title}
              </DialogTitle>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="neutral" className="text-xs">
                  {issue.type}
                </Badge>
                <span className="text-sm text-gray-500">•</span>
                <span className="text-sm text-gray-600">Owner: {issue.owner}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Description */}
          <div>
            <p className="text-sm text-gray-700">{actionDetails.description}</p>
          </div>

          {/* AI Suggestion */}
          <div className="rounded-lg bg-indigo-50/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <RiSparklingLine className="h-5 w-5 text-indigo-600" />
              <h3 className="text-sm font-semibold text-gray-900">AI Suggestion</h3>
              {actionDetails.confidence !== "N/A" && (
                <Badge variant="success" className="ml-auto text-xs">
                  {actionDetails.confidence} confidence
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-700">&quot;{actionDetails.aiSuggestion}&quot;</p>
          </div>

          {/* Impact */}
          {showImpact && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <h3 className="mb-1 text-sm font-semibold text-gray-900">Value Impact</h3>
              <p className="text-base font-semibold text-red-600">{actionDetails.impact}</p>
            </div>
          )}

          {/* What Will Happen */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">What will happen:</h3>
            <ul className="space-y-2">
              {actionDetails.details?.map((detail, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 border-t pt-6">
            <Button
              className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
              size="lg"
              onClick={onConfirm}
            >
              Confirm Action
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={onReject}
              >
                Reject
              </Button>
              <Button
                variant="outline"
                className="w-full text-gray-600"
                onClick={onArchive}
              >
                Archive Issue
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

