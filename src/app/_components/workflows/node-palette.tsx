"use client";

import { 
  RiFlashlightLine, 
  RiGitBranchLine, 
  RiPlayLine, 
  RiMailLine,
  RiDatabaseLine,
  RiTimeLine,
  RiRobotLine,
  RiFlagLine
} from "@remixicon/react";
import { Button } from "~/components/ui/button";

interface NodeType {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

const nodeTypes: NodeType[] = [
  {
    id: "trigger",
    label: "Trigger",
    icon: RiFlashlightLine,
    color: "#818CF8",
    bgColor: "#EEF2FF",
    borderColor: "#818CF8",
    description: "Start your workflow"
  },
  {
    id: "condition",
    label: "Condition",
    icon: RiGitBranchLine,
    color: "#FBBF24",
    bgColor: "#FEF3C7",
    borderColor: "#FBBF24",
    description: "Add decision logic"
  },
  {
    id: "action",
    label: "Action",
    icon: RiPlayLine,
    color: "#34D399",
    bgColor: "#D1FAE5",
    borderColor: "#34D399",
    description: "Perform an action"
  },
  {
    id: "email",
    label: "Email",
    icon: RiMailLine,
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    borderColor: "#3B82F6",
    description: "Send email"
  },
  {
    id: "crm",
    label: "CRM Update",
    icon: RiDatabaseLine,
    color: "#6366F1",
    bgColor: "#E0E7FF",
    borderColor: "#6366F1",
    description: "Update CRM records"
  },
  {
    id: "delay",
    label: "Delay",
    icon: RiTimeLine,
    color: "#FB923C",
    bgColor: "#FFEDD5",
    borderColor: "#FB923C",
    description: "Wait before next step"
  },
  {
    id: "ai",
    label: "AI Action",
    icon: RiRobotLine,
    color: "#EC4899",
    bgColor: "#FCE7F3",
    borderColor: "#EC4899",
    description: "Use AI to process"
  },
  {
    id: "end",
    label: "End",
    icon: RiFlagLine,
    color: "#6B7280",
    bgColor: "#F3F4F6",
    borderColor: "#6B7280",
    description: "End workflow"
  },
];

interface NodePaletteProps {
  onAddNode: (nodeType: NodeType) => void;
}

export function NodePalette({ onAddNode }: NodePaletteProps) {
  return (
    <div className="absolute left-4 top-4 z-10 w-56 rounded-lg border border-gray-200 bg-white shadow-lg">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">Add Node</h3>
        <p className="mt-0.5 text-xs text-gray-500">Click to add to canvas</p>
      </div>
      <div className="max-h-[calc(100vh-300px)] overflow-y-auto p-2">
        <div className="space-y-1">
          {nodeTypes.map((nodeType) => {
            const Icon = nodeType.icon;
            return (
              <button
                key={nodeType.id}
                onClick={() => onAddNode(nodeType)}
                className="flex w-full items-center space-x-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-gray-50"
              >
                <div 
                  className="flex h-8 w-8 items-center justify-center rounded-md"
                  style={{ 
                    backgroundColor: nodeType.bgColor,
                  }}
                >
                  <Icon className="h-4 w-4" style={{ color: nodeType.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">
                    {nodeType.label}
                  </div>
                  <div className="text-xs text-gray-500">
                    {nodeType.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { nodeTypes };
export type { NodeType };

