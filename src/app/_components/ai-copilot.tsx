"use client";

import { useState } from "react";
import {
  RiCloseLine,
  RiArrowDownSLine,
  RiMicLine,
} from "@remixicon/react";
import { WandSparklesIcon } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { AIWorkflowDialog, type WorkflowContext } from "./modals/ai-workflow-dialog";
import type { Agent } from "~/lib/types";
import type { AISuggestion } from "../../lib/constants";
import { agents as defaultAgents } from "../../lib/constants";

export function AICopilot() {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(defaultAgents[0]!);
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<AISuggestion | null>(null);

  const suggestions: AISuggestion[] = [
    {
      id: "1",
      title: "Reschedule meeting with Acme Corp",
      description: "Conflict detected with board meeting",
      confidence: 85,
      action: "Send",
    },
    {
      id: "2",
      title: "Follow up on TechFlow proposal",
      description: "7 days since last contact",
      confidence: 72,
      action: "Approve",
    },
    {
      id: "3",
      title: "Update CRM data for 3 contacts",
      description: "Missing phone numbers detected",
      confidence: 45,
      action: "Trigger",
    },
    {
      id: "4",
      title: "Schedule coaching session with Mike",
      description: "Performance review due",
      confidence: 90,
      action: "Send",
    },
  ];

  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 80) return "bg-green-100 text-green-700";
    if (confidence >= 60) return "bg-yellow-100 text-yellow-700";
    if (confidence >= 40) return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
  };

  function handleActionClick(suggestion: AISuggestion) {
    setSelectedSuggestion(suggestion);
    setWorkflowDialogOpen(true);
  }

  // Build context for the AI workflow dialog based on selected suggestion
  const workflowContext: WorkflowContext | undefined = selectedSuggestion ? {
    currentState: `AI Agent Assistant - ${selectedAgent.name} has identified an action: ${selectedSuggestion.title}. ${selectedSuggestion.description}. Confidence: ${selectedSuggestion.confidence}%.`,
    historicalPerformance: [
      { metric: "AI Confidence:", value: `${selectedSuggestion.confidence}%` },
      { metric: "Agent Type:", value: selectedAgent.name },
      { metric: "Priority:", value: selectedSuggestion.confidence >= 80 ? "High" : selectedSuggestion.confidence >= 60 ? "Medium" : "Low" },
      { metric: "Action Type:", value: selectedSuggestion.action }
    ],
    executionSteps: selectedSuggestion.title.toLowerCase().includes("reschedule") ? [
      "Analyze calendar conflicts and availability",
      "Draft professional rescheduling message",
      "Suggest optimal alternative time slots",
      "Send notification and await confirmation"
    ] : selectedSuggestion.title.toLowerCase().includes("follow up") ? [
      "Review last contact date and communication history",
      "Generate personalized follow-up message",
      "Include relevant proposal details and next steps",
      "Schedule send and set reminder for response"
    ] : selectedSuggestion.title.toLowerCase().includes("crm") ? [
      "Identify missing or outdated CRM fields",
      "Gather data from recent interactions",
      "Update contact records with enriched information",
      "Verify data accuracy and completeness"
    ] : [
      "Analyze current situation and context",
      "Generate recommended action plan",
      "Execute automated workflow steps",
      "Monitor results and provide feedback"
    ],
    workflowSummary: `${selectedSuggestion.action} this AI-suggested action with ${selectedSuggestion.confidence}% confidence. ${selectedAgent.name} will handle the execution and notify you of completion.`
  } : undefined;

  return (
    <>
      <AIWorkflowDialog
        open={workflowDialogOpen}
        onOpenChange={setWorkflowDialogOpen}
        workflowTitle={selectedSuggestion?.title ?? "AI Workflow"}
        workflowDescription={selectedSuggestion?.description ?? "AI-powered workflow execution"}
        context={workflowContext}
      />
      {/* FAB Button - Closed State */}
      {!isExpanded && (
        <Button
          onClick={() => setIsExpanded(true)}
          size="icon"
          className="z-20 cursor-pointer fixed bottom-8 right-8 h-14 w-14 rounded-full bg-indigo-600 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-indigo-600/90 hover:shadow-xl"
        >
          <WandSparklesIcon size={60} className="h-14 w-14 animate-pulse" />
        </Button>
      )}

      {/* Expanded Overlay Panel */}
      {isExpanded && (
        <div className="z-20 fixed bottom-8 right-8 w-[40vw] overflow-hidden rounded-2xl border border-gray-200/50 bg-white/95 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200/50 bg-white/80 p-4">
            <h3 className="text-lg font-semibold text-gray-900">
              AI Agent Assistant
            </h3>
            <div className="flex items-center space-x-3">
              {/* Agent Selector Dropdown */}
              <div className="relative">
                <Button
                  onClick={() => setAgentDropdownOpen(!agentDropdownOpen)}
                  variant="outline"
                  size="sm"
                  className="border-gray-200 bg-white/80 text-gray-600 hover:bg-gray-50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedAgent.avatar}
                    alt={selectedAgent.name}
                    className="h-5 w-5 rounded-full"
                  />
                  <span>{selectedAgent.name}</span>
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <RiArrowDownSLine className="h-4 w-4" />
                </Button>

                {/* Agent Dropdown */}
                {agentDropdownOpen && (
                  <div className="absolute right-0 top-full z-10 mt-2 w-72 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
                    {defaultAgents.map((agent) => (
                      <div
                        key={agent.name}
                        className="flex cursor-pointer items-center p-3 hover:bg-indigo-50"
                        onClick={() => {
                          setSelectedAgent(agent);
                          setAgentDropdownOpen(false);
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="mr-3 h-8 w-8 rounded-full"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {agent.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {agent.description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Close Button */}
              <Button
                onClick={() => {
                  setIsExpanded(false);
                  setAgentDropdownOpen(false);
                }}
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-gray-600"
              >
                <RiCloseLine className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="max-h-80 space-y-3 overflow-y-auto p-4">
            {suggestions.map((suggestion: AISuggestion) => (
              <div
                key={suggestion.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 bg-white/60 p-3 transition-colors hover:bg-white/80"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {suggestion.title}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {suggestion.description}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${getConfidenceBadgeColor(suggestion.confidence)}`}
                  >
                    {suggestion.confidence}%
                  </span>
                  <Button 
                    size="sm" 
                    className="bg-indigo-600 text-white hover:bg-indigo-600/90"
                    onClick={() => handleActionClick(suggestion)}
                  >
                    {suggestion.action}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div className="border-t border-gray-200/50 bg-white/80 p-4">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedAgent.avatar}
                  alt={selectedAgent.name}
                  className="h-6 w-6 rounded-full"
                />
              </div>
              <Input
                type="text"
                placeholder={selectedAgent.placeholder}
                className="w-full rounded-xl border-gray-200 bg-white/90 py-4 pl-12 pr-20 text-gray-900 shadow-sm placeholder:text-gray-400 focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/30"
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center space-x-2">
                <Button variant="outline" size="icon" className="h-7 w-7 border-gray-200 bg-white text-gray-600 hover:bg-gray-50">
                  <RiMicLine className="h-4 w-4" />
                </Button>
                <Button size="icon" className="h-7 w-7 bg-indigo-600 text-white hover:bg-indigo-600/90">
                  <WandSparklesIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
