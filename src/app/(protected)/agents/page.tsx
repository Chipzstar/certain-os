"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { AgentsDashboard, AICopilot } from "../../_components";

export default function AgentsPage() {
  return (
    <ReactFlowProvider>
      <AgentsDashboard />
      <AICopilot />
    </ReactFlowProvider>
  );
}

