"use client";

import {
  AgentsKPISection,
  AgentsListSection,
  RecentActionsSection,
} from "./agents";

export function AgentsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <AgentsKPISection />
      <AgentsListSection />
      <RecentActionsSection />
    </main>
  );
}

