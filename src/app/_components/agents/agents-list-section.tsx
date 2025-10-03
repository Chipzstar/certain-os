"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import { agentDetails, type AgentDetail } from "./constants";

export function AgentsListSection() {
  const [agents, setAgents] = useState<AgentDetail[]>(agentDetails);
  const [searchQuery, setSearchQuery] = useState("");
  const [allAgentsEnabled, setAllAgentsEnabled] = useState(true);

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

  const filteredAgents = agents.filter(
    (agent) =>
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.type.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">All Agents</span>
            <Switch
              checked={allAgentsEnabled}
              onCheckedChange={handleAllAgentsToggle}
            />
          </div>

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
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {filteredAgents.map((agent) => (
          <CustomCard key={agent.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 text-2xl">
                  {agent.icon}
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
              <Button variant="outline" className="w-full">
                Configure
              </Button>
            </div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

