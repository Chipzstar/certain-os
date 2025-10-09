"use client";

import { useState, useCallback, useEffect } from "react";
import {
  ReactFlow,
  type Node,
  type Edge,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { RiAddLine, RiTimeLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { WorkflowTemplate } from "./template-data";

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface WorkflowBuilderSectionProps {
  selectedTemplate?: WorkflowTemplate | null;
  onTemplateLoaded?: () => void;
}

export function WorkflowBuilderSection({ 
  selectedTemplate,
  onTemplateLoaded 
}: WorkflowBuilderSectionProps) {
  const [workflowName, setWorkflowName] = useState("");
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [estimatedTimeSaved, setEstimatedTimeSaved] = useState("2.5 hours/month");

  // Load template when selectedTemplate changes
  useEffect(() => {
    if (selectedTemplate) {
      setWorkflowName(selectedTemplate.name);
      setNodes(selectedTemplate.nodes);
      setEdges(selectedTemplate.edges);
      setEstimatedTimeSaved(selectedTemplate.estimatedTimeSaved);
      onTemplateLoaded?.();
    }
  }, [selectedTemplate, onTemplateLoaded]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [],
  );

  const handleAddTrigger = () => {
    const newNode: Node = {
      id: `trigger-${Date.now()}`,
      type: "default",
      position: { x: 250, y: 150 },
      data: { label: "New Trigger" },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleClear = () => {
    setWorkflowName("");
    setNodes([]);
    setEdges([]);
  };

  const handleSaveDraft = () => {
    console.log("Saving draft:", { workflowName, nodes, edges });
  };

  const handleActivateWorkflow = () => {
    console.log("Activating workflow:", { workflowName, nodes, edges });
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Workflow Builder
        </h2>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-gray-600"
          >
            Clear
          </Button>
          <Button
            size="sm"
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <RiAddLine className="mr-1 h-4 w-4" />
            New Workflow
          </Button>
        </div>
      </div>

      {/* Workflow Name Input */}
      <div className="border-b border-gray-200 px-6 py-4">
        <Input
          type="text"
          placeholder="Enter workflow name..."
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className="w-full border-gray-300 text-gray-900 placeholder:text-gray-400"
        />
      </div>

      {/* React Flow Canvas */}
      <div className="relative flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          <Controls />
          <MiniMap nodeStrokeWidth={3} zoomable pannable className="bg-white" />
        </ReactFlow>

        {/* Empty State - Add Trigger Button */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handleAddTrigger}
              className="flex h-32 w-96 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-white transition-colors hover:border-indigo-400 hover:bg-indigo-50/50"
            >
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  <RiAddLine className="h-6 w-6 text-gray-400" />
                </div>
                <span className="text-sm font-medium text-gray-600">
                  Add Trigger
                </span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <RiTimeLine className="h-4 w-4 text-gray-400" />
          <span className="text-gray-500">Estimated time saved:</span>
          <span className="font-semibold text-gray-900">{estimatedTimeSaved}</span>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            className="border-gray-300 text-gray-700"
          >
            Save Draft
          </Button>
          <Button
            size="sm"
            onClick={handleActivateWorkflow}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Activate Workflow
          </Button>
        </div>
      </div>
    </div>
  );
}
