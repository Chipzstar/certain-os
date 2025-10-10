"use client";

import { useState, useCallback, useEffect, useRef } from "react";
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
  useReactFlow,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type OnConnectEnd,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { RiTimeLine, RiEyeOffLine, RiEyeLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { WorkflowTemplate } from "./template-data";
import { NodePalette, type NodeType } from "./node-palette";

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
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const [workflowName, setWorkflowName] = useState("");
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [estimatedTimeSaved, setEstimatedTimeSaved] = useState("2.5 hours/month");
  const [showPalette, setShowPalette] = useState(false);
  const [nodeIdCounter, setNodeIdCounter] = useState(1);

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

  const onConnectEnd: OnConnectEnd = useCallback(
    (event, connectionState) => {
      // When a connection is dropped on the pane (not on a valid target), create a new node
      if (!connectionState.isValid && connectionState.fromNode) {
        const fromNodeId = connectionState.fromNode.id;
        const id = `node-${nodeIdCounter}`;
        setNodeIdCounter((prev) => prev + 1);

        // Get the position where the connection was dropped
        const targetEvent = 'changedTouches' in event ? event.changedTouches[0] : event;
        const clientX = targetEvent?.clientX ?? 0;
        const clientY = targetEvent?.clientY ?? 0;
        
        const newNode: Node = {
          id,
          type: "default",
          position: screenToFlowPosition({
            x: clientX,
            y: clientY,
          }),
          data: { label: `New Node` },
          style: {
            background: "#F3F4F6",
            border: "2px solid #6B7280",
            borderRadius: "12px",
            padding: "16px",
            width: 200,
          },
        };

        setNodes((nds) => nds.concat(newNode));
        setEdges((eds) =>
          eds.concat({ 
            id: `edge-${id}`, 
            source: fromNodeId, 
            target: id,
            animated: true,
          }),
        );
      }
    },
    [screenToFlowPosition, nodeIdCounter],
  );

  const handleAddNode = useCallback((nodeType: NodeType) => {
    const id = `${nodeType.id}-${nodeIdCounter}`;
    setNodeIdCounter((prev) => prev + 1);
    
    const newNode: Node = {
      id,
      type: "default",
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: { 
        label: nodeType.label,
      },
      style: {
        background: nodeType.bgColor,
        border: `2px solid ${nodeType.borderColor}`,
        borderRadius: "12px",
        padding: "16px",
        width: 200,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    // Hide palette after adding a node
    setShowPalette(false);
  }, [nodeIdCounter]);

  const handleClear = () => {
    setWorkflowName("");
    setNodes([]);
    setEdges([]);
    setNodeIdCounter(1);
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
            onClick={() => setShowPalette(!showPalette)}
            className="text-gray-600"
          >
            {showPalette ? (
              <>
                <RiEyeOffLine className="mr-1 h-4 w-4" />
                Hide Palette
              </>
            ) : (
              <>
                <RiEyeLine className="mr-1 h-4 w-4" />
                Show Palette
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-gray-600"
          >
            Clear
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
      <div className="relative flex-1" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectEnd={onConnectEnd}
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          <Controls />
          <MiniMap nodeStrokeWidth={3} zoomable pannable className="bg-white" />
        </ReactFlow>

        {/* Node Palette */}
        {showPalette && <NodePalette onAddNode={handleAddNode} />}

        {/* Empty State */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <RiTimeLine className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Start Building Your Workflow
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                Click on any node type from the palette to add it to the canvas
              </p>
            </div>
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
