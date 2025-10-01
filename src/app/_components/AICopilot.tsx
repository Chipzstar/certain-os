import { RiArrowDownSLine } from "@remixicon/react";
import { Input } from "~/components/ui/input";
import type { Agent } from "./types";

interface AICopilotProps {
  selectedAgent: Agent;
  setSelectedAgent: (agent: Agent) => void;
  agentDropdownOpen: boolean;
  setAgentDropdownOpen: (open: boolean) => void;
  agents: Agent[];
}

export function AICopilot({
  selectedAgent,
  setSelectedAgent,
  agentDropdownOpen,
  setAgentDropdownOpen,
  agents,
}: AICopilotProps) {
  return (
    <div className="fixed bottom-8 right-8 w-80 rounded-lg border border-gray-200/60 bg-white p-4 shadow-lg">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div
            className="relative cursor-pointer"
            onClick={() => setAgentDropdownOpen(!agentDropdownOpen)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedAgent.avatar}
              alt={selectedAgent.name}
              className="h-10 w-10 rounded-full border-2 border-indigo-600"
            />
            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600">
              <RiArrowDownSLine className="h-3 w-3 text-white" />
            </div>
          </div>

          {agentDropdownOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-80 overflow-hidden rounded-lg border border-gray-200/60 bg-white shadow-lg">
              {agents.map((agent) => (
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
        <div className="flex-1">
          <Input
            type="text"
            placeholder={selectedAgent.placeholder}
            className="h-auto border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
        </div>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600/90">
          Ask
        </button>
      </div>
    </div>
  );
}

