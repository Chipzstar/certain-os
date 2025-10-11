"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import {
  ReactFlow,
  type Node,
  type Edge,
  Controls,
  Background,
  BackgroundVariant,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { RiTimeLine, RiEyeOffLine, RiEyeLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import {
  agentDetails,
  agentRecentActions,
  type AgentDetail,
  type RecentAction,
} from "./constants";
import { 
  workflowTemplates, 
  type WorkflowTemplate 
} from "../workflows/template-data";
import { NodePalette, type NodeType } from "../workflows/node-palette";

// Common emojis for agents
const AGENT_EMOJIS = [
  "🤖",
  "🎥",
  "📊",
  "💼",
  "📧",
  "📈",
  "🎯",
  "💡",
  "🔔",
  "📱",
  "💬",
  "🎨",
  "🔍",
  "⚡",
  "🚀",
  "🎭",
  "🎪",
  "🎬",
  "📞",
  "💻",
  "⚙️",
  "🔧",
  "🛠️",
  "📝",
  "📅",
  "🗂️",
  "📌",
  "🔒",
  "🌟",
  "✨",
  "🎉",
  "👥",
  "🏆",
  "💰",
  "📦",
  "🔗",
];

export function AgentsListSection() {
  const [agents, setAgents] = useState<AgentDetail[]>(agentDetails);
  const [searchQuery, setSearchQuery] = useState("");
  const [allAgentsEnabled, setAllAgentsEnabled] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  // Filter states
  const [filterByType, setFilterByType] = useState<string[]>([]);
  const [filterByStatus, setFilterByStatus] = useState<string[]>([
    "enabled",
    "disabled",
  ]);

  // New agent form state
  const [newAgent, setNewAgent] = useState({
    name: "",
    type: "",
    icon: "",
    description: "",
  });

  // Workflow configuration state
  const [workflowNodes, setWorkflowNodes] = useState<Node[]>([]);
  const [workflowEdges, setWorkflowEdges] = useState<Edge[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [showWorkflowPalette, setShowWorkflowPalette] = useState(false);
  const [nodeIdCounter, setNodeIdCounter] = useState(1);

  // Validation state
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    type?: string;
    description?: string;
    workflow?: string;
  }>({});
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  function handleAgentToggle(agentId: string) {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === agentId ? { ...agent, enabled: !agent.enabled } : agent,
      ),
    );
  }

  function handleAllAgentsToggle(enabled: boolean) {
    setAllAgentsEnabled(enabled);
    setAgents((prev) => prev.map((agent) => ({ ...agent, enabled })));
  }

  function validateAgentForm() {
    const errors: {
      name?: string;
      type?: string;
      description?: string;
      workflow?: string;
    } = {};

    if (!newAgent.name.trim()) {
      errors.name = "Agent name is required";
    }

    if (!newAgent.type) {
      errors.type = "Agent type is required";
    }

    if (!newAgent.description.trim()) {
      errors.description = "Description is required";
    }

    if (workflowNodes.length === 0) {
      errors.workflow = "Workflow configuration is required. Please select a template or build a custom workflow.";
    }

    return errors;
  }

  function handleAddAgent() {
    const errors = validateAgentForm();
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setShowValidationErrors(true);
      return;
    }

    const agent: AgentDetail = {
      id: String(agents.length + 1),
      name: newAgent.name,
      type: newAgent.type,
      icon: newAgent.icon || "🤖",
      description: newAgent.description,
      actions: 0,
      approvalRate: 0,
      enabled: true,
    };

    setAgents((prev) => [...prev, agent]);
    setNewAgent({ name: "", type: "", icon: "", description: "" });
    setWorkflowNodes([]);
    setWorkflowEdges([]);
    setSelectedTemplate(null);
    setValidationErrors({});
    setShowValidationErrors(false);
    setIsAddDialogOpen(false);
  }

  function handleUseTemplate(templateId: string) {
    const template = workflowTemplates.find((t) => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setWorkflowNodes(template.nodes);
      setWorkflowEdges(template.edges);
      // Clear workflow validation error when a template is selected
      if (showValidationErrors && validationErrors.workflow) {
        setValidationErrors({ ...validationErrors, workflow: undefined });
      }
    }
  }

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setWorkflowNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setWorkflowEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect: OnConnect = useCallback(
    (params) => setWorkflowEdges((eds) => addEdge(params, eds)),
    [],
  );

  const handleAddWorkflowNode = useCallback((nodeType: NodeType) => {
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
    setWorkflowNodes((nds) => [...nds, newNode]);
    setShowWorkflowPalette(false);
    // Clear workflow validation error when a node is added
    if (showValidationErrors && validationErrors.workflow) {
      setValidationErrors({ ...validationErrors, workflow: undefined });
    }
  }, [nodeIdCounter, showValidationErrors, validationErrors]);

  const handleClearWorkflow = () => {
    setWorkflowNodes([]);
    setWorkflowEdges([]);
    setSelectedTemplate(null);
    setNodeIdCounter(1);
  };

  // Get unique agent types
  const agentTypes = Array.from(new Set(agents.map((agent) => agent.type)));

  const filteredAgents = agents.filter((agent) => {
    // Search filter
    const matchesSearch =
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.type.toLowerCase().includes(searchQuery.toLowerCase());

    // Type filter
    const matchesType =
      filterByType.length === 0 || filterByType.includes(agent.type);

    // Status filter
    const matchesStatus =
      (filterByStatus.includes("enabled") && agent.enabled) ||
      (filterByStatus.includes("disabled") && !agent.enabled);

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <section className="mb-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">AI Agents</h2>

        <div className="flex items-center gap-4">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <Input
              type="text"
              placeholder="Search agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-10"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                Filter
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {agentTypes.map((type) => (
                <DropdownMenuCheckboxItem
                  key={type}
                  checked={filterByType.includes(type)}
                  onCheckedChange={(checked) => {
                    setFilterByType((prev) =>
                      checked
                        ? [...prev, type]
                        : prev.filter((t) => t !== type),
                    );
                  }}
                >
                  {type}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filterByStatus.includes("enabled")}
                onCheckedChange={(checked) => {
                  setFilterByStatus((prev) =>
                    checked
                      ? [...prev, "enabled"]
                      : prev.filter((s) => s !== "enabled"),
                  );
                }}
              >
                Enabled
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filterByStatus.includes("disabled")}
                onCheckedChange={(checked) => {
                  setFilterByStatus((prev) =>
                    checked
                      ? [...prev, "disabled"]
                      : prev.filter((s) => s !== "disabled"),
                  );
                }}
              >
                Disabled
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">All Agents</span>
            <Switch
              checked={allAgentsEnabled}
              onCheckedChange={handleAllAgentsToggle}
            />
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) {
              // Reset validation errors when dialog is closed
              setValidationErrors({});
              setShowValidationErrors(false);
            }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add New Agent
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] sm:w-[90vw] md:max-w-[900px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Agent</DialogTitle>
                <DialogDescription>
                  Create a new AI agent and configure how it behaves through workflows.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details" className="relative">
                    Agent Details
                    {showValidationErrors && (validationErrors.name ?? validationErrors.type ?? validationErrors.description) && (
                      <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-red-500" />
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="workflow" className="relative">
                    Workflow Configuration
                    {showValidationErrors && validationErrors.workflow && (
                      <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-red-500" />
                    )}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="details" className="space-y-4 py-4">
                  {showValidationErrors && (validationErrors.name ?? validationErrors.type ?? validationErrors.description) && (
                    <div className="rounded-lg bg-red-50 p-4 border border-red-200">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-red-800">
                            Please fix the following errors:
                          </h3>
                          <div className="mt-2 text-sm text-red-700">
                            <ul className="list-disc pl-5 space-y-1">
                              {validationErrors.name && <li>{validationErrors.name}</li>}
                              {validationErrors.type && <li>{validationErrors.type}</li>}
                              {validationErrors.description && <li>{validationErrors.description}</li>}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="grid gap-2">
                    <label htmlFor="name" className="text-sm font-medium">
                      Agent Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="name"
                      placeholder="e.g., Sarah"
                      value={newAgent.name}
                      onChange={(e) => {
                        setNewAgent({ ...newAgent, name: e.target.value });
                        if (showValidationErrors && validationErrors.name) {
                          setValidationErrors({ ...validationErrors, name: undefined });
                        }
                      }}
                      className={showValidationErrors && validationErrors.name ? "border-red-500" : ""}
                    />
                    {showValidationErrors && validationErrors.name && (
                      <p className="text-sm text-red-600">{validationErrors.name}</p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="type" className="text-sm font-medium">
                      Agent Type <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={newAgent.type}
                      onValueChange={(value) => {
                        setNewAgent({ ...newAgent, type: value });
                        if (showValidationErrors && validationErrors.type) {
                          setValidationErrors({ ...validationErrors, type: undefined });
                        }
                      }}
                    >
                      <SelectTrigger className={showValidationErrors && validationErrors.type ? "border-red-500" : ""}>
                        <SelectValue placeholder="Select agent type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Meetings AI">Meetings AI</SelectItem>
                        <SelectItem value="Pipeline AI">Pipeline AI</SelectItem>
                        <SelectItem value="CRM AI">CRM AI</SelectItem>
                        <SelectItem value="Email AI">Email AI</SelectItem>
                        <SelectItem value="Analytics AI">
                          Analytics AI
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {showValidationErrors && validationErrors.type && (
                      <p className="text-sm text-red-600">{validationErrors.type}</p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="icon" className="text-sm font-medium">
                      Icon (emoji)
                    </label>
                    <div className="flex gap-2">
                      <div className="flex h-10 w-14 items-center justify-center rounded-md border border-input bg-background text-2xl">
                        {newAgent.icon || "🤖"}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            className="flex-1"
                            type="button"
                          >
                            Choose Emoji
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-64">
                          <div className="grid grid-cols-6 gap-1 p-2">
                            {AGENT_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() =>
                                  setNewAgent({ ...newAgent, icon: emoji })
                                }
                                className="flex h-10 w-10 items-center justify-center rounded-md text-2xl hover:bg-accent transition-colors"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="description" className="text-sm font-medium">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      id="description"
                      placeholder="Describe what this agent does..."
                      value={newAgent.description}
                      onChange={(e) => {
                        setNewAgent({ ...newAgent, description: e.target.value });
                        if (showValidationErrors && validationErrors.description) {
                          setValidationErrors({ ...validationErrors, description: undefined });
                        }
                      }}
                      rows={3}
                      className={showValidationErrors && validationErrors.description ? "border-red-500" : ""}
                    />
                    {showValidationErrors && validationErrors.description && (
                      <p className="text-sm text-red-600">{validationErrors.description}</p>
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="workflow" className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                  {showValidationErrors && validationErrors.workflow && (
                    <div className="rounded-lg bg-red-50 p-4 border border-red-200">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-red-800">
                            {validationErrors.workflow}
                          </h3>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col space-y-4">
                    {/* Workflow Templates */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Choose a Workflow Template <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {workflowTemplates.map((template) => (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => handleUseTemplate(template.id)}
                            className={`flex items-start gap-2 sm:gap-3 rounded-lg border p-2 sm:p-3 text-left transition-all ${
                              selectedTemplate?.id === template.id
                                ? "border-indigo-600 bg-indigo-50"
                                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            <template.icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 text-indigo-600" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">
                                {template.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {template.description}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Workflow Builder */}
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <label className="text-sm font-medium">
                          Workflow Canvas
                        </label>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            variant="ghost"
                            size="sm"
                            type="button"
                            onClick={() => setShowWorkflowPalette(!showWorkflowPalette)}
                            className="text-xs"
                          >
                            {showWorkflowPalette ? (
                              <>
                                <RiEyeOffLine className="mr-1 h-3 w-3" />
                                Hide Palette
                              </>
                            ) : (
                              <>
                                <RiEyeLine className="mr-1 h-3 w-3" />
                                Show Palette
                              </>
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            type="button"
                            onClick={handleClearWorkflow}
                            className="text-xs"
                          >
                            Clear
                          </Button>
                        </div>
                      </div>
                      <div className={`relative h-[250px] sm:h-[300px] md:h-[400px] w-full rounded-lg border ${showValidationErrors && validationErrors.workflow ? "border-red-500" : "border-gray-200"}`}>
                        <ReactFlow
                          nodes={workflowNodes}
                          edges={workflowEdges}
                          onNodesChange={onNodesChange}
                          onEdgesChange={onEdgesChange}
                          onConnect={onConnect}
                          fitView
                        >
                          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                          <Controls />
                        </ReactFlow>
                        {showWorkflowPalette && <NodePalette onAddNode={handleAddWorkflowNode} />}
                        {workflowNodes.length === 0 && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                              <RiTimeLine className={`mx-auto h-12 w-12 mb-3 ${showValidationErrors && validationErrors.workflow ? "text-red-400" : "text-gray-400"}`} />
                              <p className={`text-sm ${showValidationErrors && validationErrors.workflow ? "text-red-600 font-medium" : "text-gray-600"}`}>
                                Select a template or build your own workflow
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    setWorkflowNodes([]);
                    setWorkflowEdges([]);
                    setSelectedTemplate(null);
                    setValidationErrors({});
                    setShowValidationErrors(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddAgent}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  Create Agent
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {filteredAgents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 mb-4">
            <svg
              className="h-10 w-10 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No agents found
          </h3>
          <p className="text-gray-600 text-center max-w-md mb-6">
            {searchQuery || filterByType.length > 0
              ? "No agents match your current filters. Try adjusting your search or filter criteria."
              : "Get started by adding your first AI agent to automate your workflows."}
          </p>
          {(searchQuery || filterByType.length > 0) && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setFilterByType([]);
                setFilterByStatus(["enabled", "disabled"]);
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <CustomCard key={agent.id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg text-2xl overflow-hidden">
                    {agent.icon.startsWith("/") ? (
                      <Image
                        src={agent.icon}
                        alt={agent.name}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      agent.icon
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                    <p className="text-sm text-gray-600">{agent.type}</p>
                  </div>
                </div>
                <Switch
                  checked={agent.enabled}
                  onCheckedChange={() => handleAgentToggle(agent.id)}
                />
              </div>

              <p className="mt-4 text-sm text-gray-600">{agent.description}</p>

              <div className="mt-4 flex items-center justify-between bg-gray-50 p-3.5 rounded-lg">
                <div>
                  <span className="font-semibold text-gray-900">
                    {agent.actions} actions
                  </span>
                </div>
                <div>
                  <span className="font-medium text-emerald-500">
                    {agent.approvalRate}% approved
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSelectedAgentId(agent.id)}
                >
                  Configure
                </Button>
              </div>
            </CustomCard>
          ))}
        </div>
      )}

      {/* Agent Configuration Drawer */}
      <Drawer
        open={selectedAgentId !== null}
        onOpenChange={(open) => !open && setSelectedAgentId(null)}
        direction="right"
      >
        <DrawerContent direction="right" className="overflow-y-auto">
          {selectedAgentId && (() => {
            const agent = agents.find((a) => a.id === selectedAgentId);
            if (!agent) return null;

            const recentActionsForAgent: RecentAction[] = agentRecentActions[agent.id] ?? [];

            return (
              <div className="flex h-full flex-col">
                {/* Header */}
                <DrawerHeader className="border-b px-8 py-6">
                  <div className="flex items-center justify-between">
                    <DrawerTitle className="text-2xl font-bold text-gray-900">
                      {agent.name.replace(" (Default)", "")} - {agent.type}
                    </DrawerTitle>
                    <DrawerClose asChild>
                      <button className="rounded-sm text-gray-400 hover:text-gray-600 transition-colors">
                        <svg
                          className="h-6 w-6"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </DrawerClose>
                  </div>
                </DrawerHeader>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-8 py-6">
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="workflow">Workflow</TabsTrigger>
                    </TabsList>
                    <TabsContent value="overview" className="space-y-8 mt-6">
                      {/* Agent Overview */}
                      <section className="rounded-2xl bg-indigo-50/80 p-6">
                        <h3 className="mb-3 text-lg font-bold text-gray-900">
                          Agent Overview
                        </h3>
                        <p className="mb-5 text-sm leading-relaxed text-gray-600">
                          {agent.description}
                        </p>
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-gray-600">
                              Actions This Month
                            </p>
                            <p className="text-4xl font-bold text-indigo-600">
                              {agent.actions}
                            </p>
                          </div>
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-gray-600">
                              Approval Rate
                            </p>
                            <p className="text-4xl font-bold text-emerald-500">
                              {agent.approvalRate}%
                            </p>
                          </div>
                        </div>
                      </section>

                      {/* Recent Actions */}
                      <section>
                        <h3 className="mb-4 text-lg font-bold text-gray-900">
                          Recent Actions
                        </h3>
                        <div className="space-y-5">
                          {recentActionsForAgent.length > 0 ? (
                            recentActionsForAgent.map((action) => (
                              <div key={action.id} className="space-y-1">
                                <p className="text-sm font-semibold text-gray-900">
                                  {action.description}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {action.timestamp} •{" "}
                                  {action.status === "Approved"
                                    ? "Auto-approved"
                                    : action.status === "Pending"
                                      ? "Pending approval"
                                      : action.status}
                                </p>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-gray-500">
                              No recent actions
                            </p>
                          )}
                        </div>
                      </section>
                    </TabsContent>
                    <TabsContent value="workflow" className="space-y-4 mt-6">
                      {/* Workflow Templates */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Choose a Workflow Template
                        </label>
                        <div className="grid grid-cols-1 gap-3">
                          {workflowTemplates.map((template) => (
                            <button
                              key={template.id}
                              type="button"
                              onClick={() => handleUseTemplate(template.id)}
                              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                                selectedTemplate?.id === template.id
                                  ? "border-indigo-600 bg-indigo-50"
                                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              <template.icon className="h-5 w-5 flex-shrink-0 text-indigo-600" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900">
                                  {template.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {template.description}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Workflow Builder */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium">
                            Workflow Canvas
                          </label>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              type="button"
                              onClick={() => setShowWorkflowPalette(!showWorkflowPalette)}
                              className="text-xs"
                            >
                              {showWorkflowPalette ? (
                                <>
                                  <RiEyeOffLine className="mr-1 h-3 w-3" />
                                  Hide Palette
                                </>
                              ) : (
                                <>
                                  <RiEyeLine className="mr-1 h-3 w-3" />
                                  Show Palette
                                </>
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              type="button"
                              onClick={handleClearWorkflow}
                              className="text-xs"
                            >
                              Clear
                            </Button>
                          </div>
                        </div>
                        <div className="relative h-[400px] w-full rounded-lg border border-gray-200">
                          <ReactFlow
                            nodes={workflowNodes}
                            edges={workflowEdges}
                            onNodesChange={onNodesChange}
                            onEdgesChange={onEdgesChange}
                            onConnect={onConnect}
                            fitView
                          >
                            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                            <Controls />
                          </ReactFlow>
                          {showWorkflowPalette && <NodePalette onAddNode={handleAddWorkflowNode} />}
                          {workflowNodes.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="text-center">
                                <RiTimeLine className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                                <p className="text-sm text-gray-600">
                                  Select a template or build your own workflow
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Footer Actions */}
                <div className="border-t px-8 py-6">
                  <div className="flex flex-col gap-3">
                    <Button
                      className="w-full bg-indigo-600 text-sm font-semibold hover:bg-indigo-700"
                    >
                      Configure Settings
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full text-sm font-medium"
                    >
                      View Full Activity
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </DrawerContent>
      </Drawer>
    </section>
  );
}

