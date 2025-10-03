"use client";

import {
  AgentsKPISection,
  AgentsListSection,
  RecentActionsSection,
} from "../agents";

export function AgentsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <AgentsKPISection />
      <AgentsListSection />
      <RecentActionsSection />
    </main>
  );
}

