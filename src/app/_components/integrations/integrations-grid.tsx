"use client";

import { useState } from "react";
import { RiSearchLine, RiFilterLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

interface Integration {
  id: string;
  name: string;
  icon: string;
  iconBg: string;
  status: "connected" | "error" | "disconnected";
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
    status: "disconnected",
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
  {
    id: "hubspot",
    name: "HubSpot",
    icon: "https://cdn.worldvectorlogo.com/logos/hubspot.svg",
    iconBg: "bg-orange-50",
    status: "disconnected",
    description: "CRM for managing deals, contacts, and pipeline.",
    lastSync: "Not connected",
    metrics: "",
  },
];

export function IntegrationsGrid() {
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] =
    useState<Integration | null>(null);
  const [statusFilters, setStatusFilters] = useState({
    connected: true,
    error: true,
    disconnected: true,
  });

  const filteredIntegrations = integrations.filter((integration) => {
    const matchesSearch = integration.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilters[integration.status];
    return matchesSearch && matchesStatus;
  });

  const activeFilterCount = Object.values(statusFilters).filter(
    (v) => !v,
  ).length;

  const handleOpenSettings = (integration: Integration) => {
    setSelectedIntegration(integration);
    setSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
    setSelectedIntegration(null);
  };

  const handleOpenConnect = (integration: Integration) => {
    setSelectedIntegration(integration);
    setConnectOpen(true);
  };

  const handleCloseConnect = () => {
    setConnectOpen(false);
    setSelectedIntegration(null);
  };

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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-medium text-white">
                  {activeFilterCount}
                </span>
              )}
              <RiFilterLine className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={statusFilters.connected}
              onCheckedChange={(checked) =>
                setStatusFilters((prev) => ({ ...prev, connected: checked }))
              }
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Connected</span>
              </div>
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={statusFilters.error}
              onCheckedChange={(checked) =>
                setStatusFilters((prev) => ({ ...prev, error: checked }))
              }
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-orange-500" />
                <span>Connection Issue</span>
              </div>
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={statusFilters.disconnected}
              onCheckedChange={(checked) =>
                setStatusFilters((prev) => ({ ...prev, disconnected: checked }))
              }
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-gray-400" />
                <span>Not Connected</span>
              </div>
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
                            : integration.status === "error"
                              ? "bg-orange-500"
                              : "bg-gray-400"
                        }`}
                      />
                      <span
                        className={`text-xs font-medium ${
                          integration.status === "connected"
                            ? "text-emerald-600"
                            : integration.status === "error"
                              ? "text-orange-600"
                              : "text-gray-600"
                        }`}
                      >
                        {integration.status === "connected"
                          ? "Connected"
                          : integration.status === "error"
                            ? "Connection Issue"
                            : "Not Connected"}
                      </span>
                    </div>
                  </div>
                </div>
                <Switch
                  checked={integration.status === "connected"}
                  disabled={
                    integration.status === "error" ||
                    integration.status === "disconnected"
                  }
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
                <Button
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => handleOpenConnect(integration)}
                >
                  Reconnect
                </Button>
              ) : integration.status === "disconnected" ? (
                <Button
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => handleOpenConnect(integration)}
                >
                  Connect
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => handleOpenSettings(integration)}
                >
                  Settings
                </Button>
              )}
            </div>
          </CustomCard>
        ))}
      </div>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              {selectedIntegration && (
                <>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${selectedIntegration.iconBg}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedIntegration.icon}
                      alt={selectedIntegration.name}
                      className="h-6 w-6"
                    />
                  </div>
                  <div>
                    <DialogTitle>{selectedIntegration.name} Settings</DialogTitle>
                    <DialogDescription>
                      Configure sync preferences and options
                    </DialogDescription>
                  </div>
                </>
              )}
            </div>
          </DialogHeader>

          {selectedIntegration && (
            <div className="space-y-6 py-4">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-900">
                  Sync Settings
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Auto-sync
                    </p>
                    <p className="text-xs text-gray-500">
                      Automatically sync data at regular intervals
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Sync frequency
                    </p>
                    <p className="text-xs text-gray-500">Every 15 minutes</p>
                  </div>
                  <Button variant="outline" size="sm">
                    Change
                  </Button>
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="mb-3 text-sm font-semibold text-gray-900">
                  Notifications
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Sync errors
                      </p>
                      <p className="text-xs text-gray-500">
                        Get notified when sync fails
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Status updates
                      </p>
                      <p className="text-xs text-gray-500">
                        Receive periodic status updates
                      </p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="mb-3 text-sm font-semibold text-gray-900">
                  Data Management
                </h4>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm"
                  >
                    View sync logs
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm"
                  >
                    Re-sync all data
                  </Button>
                </div>
              </div>

              <div className="border-t pt-6">
                <Button
                  variant="outline"
                  className="w-full border-red-300 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800"
                  onClick={handleCloseSettings}
                >
                  Disconnect Integration
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseSettings}>
              Cancel
            </Button>
            <Button onClick={handleCloseSettings}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              {selectedIntegration && (
                <>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${selectedIntegration.iconBg}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedIntegration.icon}
                      alt={selectedIntegration.name}
                      className="h-6 w-6"
                    />
                  </div>
                  <div>
                    <DialogTitle>
                      {selectedIntegration.status === "error"
                        ? `Reconnect ${selectedIntegration.name}`
                        : `Connect ${selectedIntegration.name}`}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedIntegration.status === "error"
                        ? "Authenticate to restore your connection"
                        : "Connect your account to start syncing data"}
                    </DialogDescription>
                  </div>
                </>
              )}
            </div>
          </DialogHeader>

          {selectedIntegration && (
            <div className="space-y-6 py-4">
              {selectedIntegration.status === "error" && (
                <div className="rounded-lg bg-orange-50 border border-orange-200 p-4">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-orange-600"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-orange-900">
                        Connection Issue
                      </h4>
                      <p className="mt-1 text-sm text-orange-700">
                        {selectedIntegration.errorMessage ??
                          "Your authentication has expired. Please reconnect to continue syncing."}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  {selectedIntegration.status === "error"
                    ? "Click the button below to re-authenticate and restore your connection."
                    : "You'll be redirected to authenticate with your account. Make sure to grant the necessary permissions for data syncing."}
                </p>

                <div className="rounded-lg bg-gray-50 p-4">
                  <h4 className="mb-2 text-sm font-semibold text-gray-900">
                    What will be synced:
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>Account and contact information</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>Activities and interactions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>Pipeline and deal information</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseConnect}>
              Cancel
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handleCloseConnect}
            >
              {selectedIntegration?.status === "error"
                ? "Reconnect Now"
                : "Connect Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

