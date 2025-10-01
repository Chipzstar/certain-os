"use client";

import { useState } from "react";
import { 
  DashboardSidebar, 
  MainDashboard, 
  AICopilot, 
  agents,
  type Agent 
} from "./_components";

export default function Home() {
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent>(agents[0]!);
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar 
        insightsOpen={insightsOpen}
        setInsightsOpen={setInsightsOpen}
      />

      <MainDashboard />

      <AICopilot
        selectedAgent={selectedAgent}
        setSelectedAgent={setSelectedAgent}
        agentDropdownOpen={agentDropdownOpen}
        setAgentDropdownOpen={setAgentDropdownOpen}
        agents={agents}
      />
    </div>
  );
}
