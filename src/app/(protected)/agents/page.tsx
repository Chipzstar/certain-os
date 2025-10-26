"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { AgentsDashboard } from "../../_components";

export default function AgentsPage() {
  return (
    <ReactFlowProvider>
      <AgentsDashboard />
    </ReactFlowProvider>
  );
}

