"use client";

import { Badge } from "~/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "~/components/ui/select";

interface Workflow {
  id: string;
  name: string;
  status: "active" | "paused";
  owner: string;
  runsThisMonth: number;
  timeSaved: string;
}

const workflows: Workflow[] = [
  {
    id: "1",
    name: "Stalled Deal Nudge",
    status: "active",
    owner: "Sarah Johnson",
    runsThisMonth: 142,
    timeSaved: "8.2h",
  },
  {
    id: "2",
    name: "Meeting Logger",
    status: "active",
    owner: "Mike Chen",
    runsThisMonth: 120,
    timeSaved: "6.8h",
  },
  {
    id: "3",
    name: "CRM Hygiene Check",
    status: "paused",
    owner: "Team Wide",
    runsThisMonth: 23,
    timeSaved: "1.2h",
  },
];

interface ActiveWorkflowsSectionProps {
  onPreview?: (workflowId: string) => void;
}

export function ActiveWorkflowsSection({ onPreview }: ActiveWorkflowsSectionProps) {
  return (
    <div className="h-full overflow-y-auto border-l border-gray-200 bg-white p-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Active Workflows
        </h2>
        <Select defaultValue="all-teams">
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="All Teams" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-teams">All Teams</SelectItem>
            <SelectItem value="my-team">My Team</SelectItem>
            <SelectItem value="sales">Sales</SelectItem>
            <SelectItem value="marketing">Marketing</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-4">
        {workflows.map((workflow) => (
          <div
            key={workflow.id}
            onClick={() => onPreview?.(workflow.id)}
            className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md cursor-pointer"
          >
            <div className="mb-3 flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900">
                  {workflow.name}
                </h3>
              </div>
              <div className="ml-2 flex items-center space-x-2">
                <Badge
                  variant={workflow.status === "active" ? "default" : "secondary"}
                  className={
                    workflow.status === "active"
                      ? "bg-green-100 text-green-700 hover:bg-green-100"
                      : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                  }
                >
                  {workflow.status === "active" ? "Active" : "Paused"}
                </Badge>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-gray-500">
                Owner: <span className="text-gray-700">{workflow.owner}</span>
              </p>
              <p className="text-xs text-gray-500">
                {workflow.runsThisMonth} runs this month •{" "}
                {workflow.timeSaved} saved
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

