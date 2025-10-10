"use client";

import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { RiTimeLine, RiPlayLine } from "@remixicon/react";
import type { WorkflowTemplate } from "./template-data";

interface WorkflowPreviewDialogProps {
  template: WorkflowTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUseTemplate: (templateId: string) => void;
  mode?: "template" | "clone";
}

export function WorkflowPreviewDialog({
  template,
  open,
  onOpenChange,
  onUseTemplate,
  mode = "template",
}: WorkflowPreviewDialogProps) {
  if (!template) return null;

  const Icon = template.icon;

  function handleUseTemplate() {
    if (template) {
      onUseTemplate(template.id);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[85vh] p-0">
        <div className="flex h-full flex-col">
          {/* Header */}
          <DialogHeader className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-start space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
                <Icon className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  {template.name}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-gray-600">
                  {template.description}
                </DialogDescription>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                    {template.category}
                  </Badge>
                  {template.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </DialogHeader>

          {/* Workflow Preview */}
          <div className="flex-1 bg-gray-50 relative">
            <ReactFlow
              nodes={template.nodes}
              edges={template.edges}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              zoomOnPinch={false}
              preventScrolling={false}
            >
              <Background 
                variant={BackgroundVariant.Dots} 
                gap={16} 
                size={1}
                color="#D1D5DB"
              />
              <Controls 
                showZoom={true}
                showFitView={true}
                showInteractive={false}
              />
            </ReactFlow>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-6 py-4">
            <div className="flex items-center space-x-2 text-sm">
              <RiTimeLine className="h-4 w-4 text-indigo-500" />
              <span className="text-gray-600">Estimated time saved:</span>
              <span className="font-semibold text-gray-900">
                {template.estimatedTimeSaved}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-gray-300"
              >
                Close
              </Button>
              <Button
                onClick={handleUseTemplate}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <RiPlayLine className="mr-2 h-4 w-4" />
                {mode === "clone" ? "Clone Workflow" : "Use This Template"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

