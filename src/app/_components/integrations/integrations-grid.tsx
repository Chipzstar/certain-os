"use client";

import { useState } from "react";
import { RiSearchLine, RiFilterLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";

interface Integration {
  id: string;
  name: string;
  icon: string;
  iconBg: string;
  status: "connected" | "error";
  description: string;
  lastSync: string;
  metrics: string;
  errorMessage?: string;
}

const integrations: Integration[] = [
  {
    id: "salesforce",
    name: "Salesforce",
    icon: "https://cdn.worldvectorlogo.com/logos/salesforce-2.svg",
    iconBg: "bg-blue-50",
    status: "connected",
    description: "Syncs accounts, contacts, and opportunities every 15 min.",
    lastSync: "Last sync: 2m ago",
    metrics: "247 records",
  },
  {
    id: "gmail",
    name: "Gmail",
    icon: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg",
    iconBg: "bg-red-50",
    status: "connected",
    description: "Syncs inbound & outbound rep communication.",
    lastSync: "Last sync: 5m ago",
    metrics: "89 emails",
  },
  {
    id: "slack",
    name: "Slack",
    icon: "https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg",
    iconBg: "bg-purple-50",
    status: "connected",
    description: "Sends alerts and notifications to team channels.",
    lastSync: "Last sync: 1m ago",
    metrics: "12 alerts",
  },
  {
    id: "salesloft",
    name: "SalesLoft",
    icon: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iIzI0MjkyRiIvPgo8cGF0aCBkPSJNMTYgOEwxMiAxNkwxNiAyNEwyMCAxNkwxNiA4WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==",
    iconBg: "bg-gray-50",
    status: "error",
    description: "Authentication expired. Please reconnect to sync activities.",
    lastSync: "Last sync: 24h ago",
    metrics: "",
    errorMessage: "Authentication expired. Please reconnect to sync activities.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "https://cdn.worldvectorlogo.com/logos/linkedin-icon-2.svg",
    iconBg: "bg-blue-50",
    status: "connected",
    description: "Logs InMails and outreach activities from Sales Navigator.",
    lastSync: "Last sync: 8m ago",
    metrics: "34 activities",
  },
  {
    id: "zoom",
    name: "Zoom",
    icon: "https://cdn.worldvectorlogo.com/logos/zoom-communications-logo.svg",
    iconBg: "bg-blue-50",
    status: "connected",
    description: "Syncs meeting attendance, recordings, and transcripts.",
    lastSync: "Last sync: 3m ago",
    metrics: "18 meetings",
  },
  {
    id: "gcal",
    name: "Google Calendar",
    icon: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg",
    iconBg: "bg-white",
    status: "connected",
    description: "Logs scheduled meetings automatically.",
    lastSync: "Last sync: 1m ago",
    metrics: "42 events",
  },
  {
    id: "tableau",
    name: "Tableau",
    icon: "https://cdn.worldvectorlogo.com/logos/tableau-software.svg",
    iconBg: "bg-blue-50",
    status: "connected",
    description: "For reporting and dashboard visualizations.",
    lastSync: "Last sync: 15m ago",
    metrics: "8 dashboards",
  },
];

export function IntegrationsGrid() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredIntegrations = integrations.filter((integration) =>
    integration.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h2 className="text-xl font-semibold text-gray-900">Integrations</h2>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search integrations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <span>Filter</span>
          <RiFilterLine className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {filteredIntegrations.map((integration) => (
          <CustomCard
            key={integration.id}
            className={
              integration.status === "error"
                ? "border-2 border-orange-300"
                : ""
            }
          >
            <div className="flex flex-col">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${integration.iconBg}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={integration.icon}
                      alt={integration.name}
                      className="h-6 w-6"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">
                      {integration.name}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          integration.status === "connected"
                            ? "bg-emerald-500"
                            : "bg-orange-500"
                        }`}
                      />
                      <span
                        className={`text-xs font-medium ${
                          integration.status === "connected"
                            ? "text-emerald-600"
                            : "text-orange-600"
                        }`}
                      >
                        {integration.status === "connected"
                          ? "Connected"
                          : "Connection Issue"}
                      </span>
                    </div>
                  </div>
                </div>
                <Switch
                  checked={integration.status === "connected"}
                  disabled={integration.status === "error"}
                />
              </div>

              <p className="mb-4 text-sm text-gray-600">
                {integration.description}
              </p>

              <div className="mb-4 text-sm text-gray-500">
                {integration.lastSync}
                {integration.metrics && (
                  <>
                    {" • "}
                    <span className="font-medium">{integration.metrics}</span>
                  </>
                )}
              </div>

              {integration.status === "error" ? (
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                  Reconnect
                </Button>
              ) : (
                <Button variant="outline" className="w-full">
                  Settings
                </Button>
              )}
            </div>
          </CustomCard>
        ))}
      </div>
    </div>
  );
}

