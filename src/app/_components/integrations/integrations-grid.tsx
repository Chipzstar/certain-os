"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RiFilterLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { api, type RouterOutputs } from "~/trpc/react";
import { toast } from "sonner";
import { ExternalLink, Loader2 } from "lucide-react";
import Image from "next/image";
import type { IntegrationConfig } from "./types";
import { logger } from "~/lib/logger";
import { Input } from "~/components/ui/input";
import { SalesloftWebhookSettings } from "./salesloft-webhook-settings";

interface IntegrationsGridProps {
  _integrationsData: RouterOutputs["integrations"]["getIntegrations"];
}

const integrationsConfig: IntegrationConfig[] = [
  {
    id: "salesforce",
    name: "Salesforce",
    icon: "https://cdn.worldvectorlogo.com/logos/salesforce-2.svg",
    iconBg: "bg-blue-50",
    description: "Sync contacts and opportunities from your CRM",
    required: true,
    companyWide: true,
  },
  {
    id: "gmail",
    name: "Gmail",
    icon: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg",
    iconBg: "bg-red-50",
    description: "Sync your email conversations and track engagement",
    required: true,
  },
  {
    id: "slack",
    name: "Slack",
    icon: "https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg",
    iconBg: "bg-purple-50",
    description: "Sends alerts and notifications to team channels.",
    required: true,
    companyWide: true,
  },
  {
    id: "salesloft",
    name: "SalesLoft",
    icon: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iIzI0MjkyRiIvPgo8cGF0aCBkPSJNMTYgOEwxMiAxNkwxNiAyNEwyMCAxNkwxNiA4WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==",
    iconBg: "bg-gray-50",
    description: "Sync your sales call activities and opportunities",
    required: true,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "https://cdn.worldvectorlogo.com/logos/linkedin-icon-2.svg",
    iconBg: "bg-blue-50",
    description: "Logs InMails and outreach activities from Sales Navigator.",
    required: false,
    hidden: true,
  },
  {
    id: "zoom",
    name: "Zoom",
    icon: "https://cdn.worldvectorlogo.com/logos/zoom-communications-logo.svg",
    iconBg: "bg-blue-50",
    description: "Syncs meeting attendance, recordings, and transcripts.",
    required: false,
  },
  {
    id: "calendar",
    name: "Google Calendar",
    icon: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg",
    iconBg: "bg-white",
    description: "Track your meetings and schedule management",
    required: true,
  },
  {
    id: "tableau",
    name: "Tableau",
    icon: "https://cdn.worldvectorlogo.com/logos/tableau-software.svg",
    iconBg: "bg-blue-50",
    description: "For reporting and dashboard visualizations.",
    required: false,
    hidden: true,
  },
  {
    id: "hubspot",
    name: "HubSpot",
    icon: "https://cdn.worldvectorlogo.com/logos/hubspot.svg",
    iconBg: "bg-orange-50",
    description: "Sync contacts and deals from your CRM",
    required: false,
    hidden: true,
  },
];

export function IntegrationsGrid({ _integrationsData }: IntegrationsGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<
    | (IntegrationConfig & {
        status: "connected" | "inactive" | "expired" | "error" | "disconnected";
        lastSync: string;
        metrics: string;
        isConnected: boolean;
        integrationType: "personal" | "company" | null;
        isActive: boolean;
      })
    | null
  >(null);
  const [statusFilters, setStatusFilters] = useState({
    connected: true,
    inactive: true,
    expired: true,
    error: true,
    disconnected: true,
  });
  const [slackEmail, setSlackEmail] = useState("");
  const [salesloftEmail, setSalesloftEmail] = useState("");
  const [linkingIntegrationId, setLinkingIntegrationId] = useState<
    "slack" | "salesloft" | null
  >(null);

  //Queries
  const {
    data: integrationsData = _integrationsData,
    refetch: refetchIntegrations,
  } = api.integrations.getIntegrations.useQuery();

  // Mutations
  const { mutateAsync: toggleIntegrationStatus } =
    api.integrations.toggleIntegrationStatus.useMutation({
      onSuccess: () => {
        void refetchIntegrations();
      },
    });
  const { mutateAsync: disconnectIntegration } =
    api.integrations.disconnectIntegration.useMutation({
      onSuccess: () => {
        void refetchIntegrations();
      },
    });
  const { mutateAsync: validateIntegrations } =
    api.integrations.validateIntegrations.useMutation({
      onSuccess: () => {
        void refetchIntegrations();
      },
    });
  const { mutateAsync: linkSlackUser, isPending: linkSlackUserPending } =
    api.onboarding.linkSlackUser.useMutation({
      onSuccess: () => {
        void refetchIntegrations();
      },
    });
  const {
    mutateAsync: linkSalesloftUser,
    isPending: linkSalesloftUserPending,
  } = api.onboarding.linkSalesloftUser.useMutation({
    onSuccess: () => {
      void refetchIntegrations();
    },
  });

  // Handle OAuth callback results
  useEffect(() => {
    const connected = searchParams.get("connected");
    const error = searchParams.get("error");

    if (connected) {
      toast.success(`Successfully connected to ${connected}`);
      void refetchIntegrations();
      // Clean up URL
      router.replace("/integrations");
    } else if (error) {
      toast.error(`Failed to connect: ${error}`);
      // Clean up URL
      router.replace("/integrations");
    }
  }, [searchParams, router]);

  // Validate integrations on mount
  useEffect(() => {
    const runValidation = async () => {
      // Only validate if there are connected integrations
      if (!integrationsData?.integrations.length) {
        return;
      }

      setIsValidating(true);
      try {
        const result = await validateIntegrations();

        // Show success toast if any integrations were automatically refreshed
        if (result?.refreshedIntegrations.length > 0) {
          toast.success(
            `${result.refreshedIntegrations.length} integration(s) automatically refreshed`,
            {
              description: `Refreshed: ${result.refreshedIntegrations.join(", ")}`,
            },
          );
        }

        // Show toast if any integrations failed validation after refresh attempt
        if (result?.failedIntegrations.length > 0) {
          toast.error(
            `${result.failedIntegrations.length} integration(s) need reconnection`,
            {
              description: `Please reconnect: ${result.failedIntegrations.join(", ")}`,
            },
          );
        }
      } catch (error) {
        console.error("Integration validation error:", error);
        // Silently fail - don't show error to user
      } finally {
        setIsValidating(false);
      }
    };

    void runValidation();
    // Only run on initial mount, not when integrationsData changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Create integration status from real data
  const integrationsWithStatus = integrationsConfig.map((integration) => {
    // Find the integration in the real data
    const realIntegration = integrationsData?.integrations.find(
      (int) => int.provider === integration.id,
    );

    const isConnected = Boolean(realIntegration);
    const integrationType = realIntegration?.type ?? null;

    let status:
      | "connected"
      | "inactive"
      | "expired"
      | "error"
      | "disconnected" = "disconnected";
    let lastSync = "Not connected";
    let metrics = "";
    let isActive = false;

    if (isConnected && realIntegration) {
      // Check various status conditions
      const isExpired =
        realIntegration.tokenExpiresAt &&
        realIntegration.tokenExpiresAt <= new Date();

      // Determine status based on priority
      if (realIntegration.status === "error") {
        status = "error";
      } else if (isExpired || realIntegration.status === "expired") {
        status = "expired";
      } else if (realIntegration.status === "inactive") {
        status = "inactive";
      } else if (realIntegration.status === "active") {
        status = "connected";
      } else {
        status = "disconnected";
      }

      isActive = realIntegration.status === "active";

      lastSync = realIntegration?.lastSyncedAt
        ? `Last sync: ${new Date(realIntegration.lastSyncedAt).toLocaleString()}`
        : isActive
          ? "Active"
          : status === "inactive"
            ? "Paused"
            : "Ready";
      metrics = integrationType === "company" ? "Company-wide" : "Personal";
    }

    return {
      ...integration,
      status,
      lastSync,
      metrics,
      isConnected,
      integrationType,
      isActive,
    };
  });

  const filteredIntegrations = integrationsWithStatus.filter((integration) => {
    const matchesStatus = statusFilters[integration.status];
    return matchesStatus;
  });

  const activeFilterCount = Object.values(statusFilters).filter(
    (v) => !v,
  ).length;

  const handleOpenSettings = (
    integration: (typeof integrationsWithStatus)[0],
  ) => {
    setSelectedIntegration(integration);
    setSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
    setSelectedIntegration(null);
  };

  const handleOpenConnect = (
    integration: (typeof integrationsWithStatus)[0],
  ) => {
    setSelectedIntegration(integration);
    setConnectOpen(true);
  };

  const handleCloseConnect = () => {
    setConnectOpen(false);
    setSelectedIntegration(null);
  };

  const handleOpenDisconnect = (
    integration: (typeof integrationsWithStatus)[0],
  ) => {
    setSelectedIntegration(integration);
    setDisconnectOpen(true);
  };

  const handleCloseDisconnect = () => {
    setDisconnectOpen(false);
    setSelectedIntegration(null);
  };

  const handleToggle = async (
    integration: (typeof integrationsWithStatus)[0],
    checked: boolean,
  ) => {
    try {
      // For company-wide integrations, check if user is a manager
      if (
        integration.integrationType === "company" &&
        !integrationsData?.isManager
      ) {
        toast.error("Only team managers can toggle company-wide integrations");
        return;
      }

      await toggleIntegrationStatus({
        provider: integration.id,
        active: checked,
      });

      toast.success(
        checked
          ? `${integration.name} has been activated`
          : `${integration.name} has been paused`,
      );
    } catch (error) {
      toast.error(`Failed to update ${integration.name}`);
      console.error("Toggle error:", error);
    }
  };

  const handleConnect = async (integration: IntegrationConfig) => {
    try {
      // Special handling for company-wide integrations
      if (integration.companyWide) {
        if (!integrationsData?.isManager) {
          toast.error(
            "Only team managers can connect company-wide integrations",
          );
          return;
        }

        // Check if already connected at company level
        const existingCompany = integrationsData?.integrations.find(
          (int) =>
            int.provider === integration.id &&
            int.type === "company" &&
            int.status === "active",
        );

        if (existingCompany) {
          toast.info(
            `${integration.name} is already connected for your company`,
          );
          return;
        }
      }

      toast.info(`Connecting to ${integration.name}...`);

      // Each integration has its own OAuth flow with redirect context
      const oauthUrl = `/api/oauth/${integration.id}?redirect=${encodeURIComponent("/integrations")}`;
      window.location.href = oauthUrl;
    } catch (error) {
      toast.error(`Failed to connect to ${integration.name}`);
      console.error("Connection error:", error);
    }
  };

  const handleDisconnect = async () => {
    if (!selectedIntegration) return;

    try {
      // For company-wide integrations, check if user is a manager
      if (selectedIntegration.companyWide && !integrationsData?.isManager) {
        toast.error(
          "Only team managers can disconnect company-wide integrations",
        );
        return;
      }

      await disconnectIntegration({
        provider: selectedIntegration.id,
      });

      toast.success(`Disconnected from ${selectedIntegration.name}`);
      handleCloseDisconnect();
      // Refresh the page to get updated data from server
      router.refresh();
    } catch (error) {
      toast.error(`Failed to disconnect from ${selectedIntegration.name}`);
      console.error("Disconnection error:", error);
    }
  };

  const handleLinkSlack = async () => {
    if (!slackEmail?.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const result = await linkSlackUser({ email: slackEmail });
      logger.info("Slack linking result:", result);
      toast.success("Successfully linked Slack account!");
      setSlackEmail("");
      setLinkingIntegrationId(null);
      if (settingsOpen) {
        handleCloseSettings();
      }
      void refetchIntegrations();
    } catch (error) {
      // Error is already shown by tRPC error handler
      console.error("Slack linking error:", error);
    }
  };

  const handleLinkSalesloft = async () => {
    if (!salesloftEmail?.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const result = await linkSalesloftUser({ email: salesloftEmail });
      logger.info("Salesloft linking result:", result);
      toast.success("Successfully linked Salesloft account!");
      setSalesloftEmail("");
      setLinkingIntegrationId(null);
      if (settingsOpen) {
        handleCloseSettings();
      }
      void refetchIntegrations();
    } catch (error) {
      // Error is already shown by tRPC error handler
      console.error("Salesloft linking error:", error);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-gray-900">Integrations</h2>
        {isValidating && (
          <span className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Validating integrations...
          </span>
        )}
        <div className="flex items-center gap-3">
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
                checked={statusFilters.inactive}
                onCheckedChange={(checked) =>
                  setStatusFilters((prev) => ({ ...prev, inactive: checked }))
                }
              >
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Paused</span>
                </div>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilters.expired}
                onCheckedChange={(checked) =>
                  setStatusFilters((prev) => ({ ...prev, expired: checked }))
                }
              >
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <span>Expired</span>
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
                  setStatusFilters((prev) => ({
                    ...prev,
                    disconnected: checked,
                  }))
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
      </div>

      <div className="grid grid-cols-4 gap-6">
        {filteredIntegrations
          .filter((integration) => !integration.hidden)
          .map((integration) => {
            return (
              <CustomCard
                key={integration.id}
                className={
                  integration.status === "error"
                    ? "border-2 border-orange-300"
                    : integration.status === "expired"
                      ? "border-2 border-red-300"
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
                                : integration.status === "inactive"
                                  ? "bg-amber-500"
                                  : integration.status === "expired"
                                    ? "bg-red-500"
                                    : integration.status === "error"
                                      ? "bg-orange-500"
                                      : "bg-gray-400"
                            }`}
                          />
                          <span
                            className={`text-xs font-medium ${
                              integration.status === "connected"
                                ? "text-emerald-600"
                                : integration.status === "inactive"
                                  ? "text-amber-600"
                                  : integration.status === "expired"
                                    ? "text-red-600"
                                    : integration.status === "error"
                                      ? "text-orange-600"
                                      : "text-gray-600"
                            }`}
                          >
                            {integration.status === "connected"
                              ? "Connected"
                              : integration.status === "inactive"
                                ? "Paused"
                                : integration.status === "expired"
                                  ? "Expired"
                                  : integration.status === "error"
                                    ? "Connection Issue"
                                    : "Not Connected"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={integration.isActive}
                      onCheckedChange={(checked) => {
                        if (!integration.isConnected) {
                          // If not connected at all, open connect dialog
                          handleOpenConnect(integration);
                        } else {
                          // If connected, toggle active/inactive
                          void handleToggle(integration, checked);
                        }
                      }}
                      disabled={
                        integration.status === "error" ||
                        integration.status === "expired"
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
                        <span className="font-medium">
                          {integration.metrics}
                        </span>
                      </>
                    )}
                  </div>

                  {(() => {
                    // Check if this is Slack or Salesloft that needs user linking
                    const isSlack = integration.id === "slack";
                    const isSalesloft = integration.id === "salesloft";
                    const isBDR = !integrationsData?.isManager;
                    const needsSlackLinking =
                      isSlack &&
                      integrationsData?.hasSlackAccess &&
                      !integrationsData?.hasSlackUserId &&
                      isBDR; // Only show on card for BDRs
                    const needsSalesloftLinking =
                      isSalesloft &&
                      integrationsData?.hasSalesloftAccess &&
                      !integrationsData?.hasSalesloftUserId &&
                      isBDR; // Only show on card for BDRs

                    // Show linking interface on card for BDRs only (mandatory)
                    if (needsSlackLinking) {
                      return (
                        <div className="space-y-2">
                          <Input
                            type="email"
                            placeholder="your.email@company.com"
                            value={slackEmail}
                            onChange={(e) => setSlackEmail(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                void handleLinkSlack();
                              }
                            }}
                          />
                          <Button
                            onClick={handleLinkSlack}
                            disabled={linkSlackUserPending ?? !slackEmail}
                            className="w-full"
                          >
                            {linkSlackUserPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Link Slack Account"
                            )}
                          </Button>
                        </div>
                      );
                    }

                    if (needsSalesloftLinking) {
                      return (
                        <div className="space-y-2">
                          <Input
                            type="email"
                            placeholder="your.email@company.com"
                            value={salesloftEmail}
                            onChange={(e) => setSalesloftEmail(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                void handleLinkSalesloft();
                              }
                            }}
                          />
                          <Button
                            onClick={handleLinkSalesloft}
                            disabled={
                              linkSalesloftUserPending ?? !salesloftEmail
                            }
                            className="w-full"
                          >
                            {linkSalesloftUserPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Link Salesloft Account"
                            )}
                          </Button>
                        </div>
                      );
                    }

                    // Normal button rendering for other cases
                    if (
                      integration.status === "error" ||
                      integration.status === "expired"
                    ) {
                      return (
                        <Button
                          className="w-full bg-indigo-600 hover:bg-indigo-700"
                          onClick={() => handleOpenConnect(integration)}
                        >
                          Reconnect
                        </Button>
                      );
                    }

                    if (integration.status === "disconnected") {
                      return (
                        <Button
                          className="w-full bg-indigo-600 hover:bg-indigo-700"
                          onClick={() => handleOpenConnect(integration)}
                        >
                          Connect
                        </Button>
                      );
                    }

                    return (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleOpenSettings(integration)}
                      >
                        Settings
                      </Button>
                    );
                  })()}
                </div>
              </CustomCard>
            );
          })}
      </div>

      {/* Connect Dialog */}
      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              {selectedIntegration && (
                <>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${selectedIntegration.iconBg}`}
                  >
                    <Image
                      src={selectedIntegration.icon}
                      alt={selectedIntegration.name}
                      width={24}
                      height={24}
                    />
                  </div>
                  <div>
                    <DialogTitle>
                      Connect {selectedIntegration.name}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedIntegration.companyWide
                        ? "This integration will be available for your entire team"
                        : "This integration will be personal to your account"}
                    </DialogDescription>
                  </div>
                </>
              )}
            </div>
          </DialogHeader>

          {selectedIntegration && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-gray-600">
                {selectedIntegration.description}
              </p>

              {selectedIntegration.companyWide && (
                <div className="rounded-lg bg-blue-50 p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h4 className="text-sm font-medium text-blue-800">
                        Company-wide Integration
                      </h4>
                      <div className="mt-2 text-sm text-blue-700">
                        <p>
                          This integration will be shared across your team. Only
                          team managers can set up company-wide integrations.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseConnect}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedIntegration) {
                  void handleConnect(selectedIntegration);
                  handleCloseConnect();
                }
              }}
              disabled={
                selectedIntegration?.id === "salesforce" &&
                !integrationsData?.isManager &&
                !integrationsData?.hasSalesforceAccess
              }
            >
              {selectedIntegration?.id === "salesforce" &&
              !integrationsData?.isManager &&
              !integrationsData?.hasSalesforceAccess
                ? "Manager Required"
                : "Connect"}
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              {selectedIntegration && (
                <>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${selectedIntegration.iconBg}`}
                  >
                    <Image
                      src={selectedIntegration.icon}
                      alt={selectedIntegration.name}
                      width={24}
                      height={24}
                    />
                  </div>
                  <div>
                    <DialogTitle>
                      {selectedIntegration.name} Settings
                    </DialogTitle>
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
              {/* Re-link account section for Slack/Salesloft */}
              {((selectedIntegration.id === "slack" &&
                integrationsData?.hasSlackAccess) ||
                (selectedIntegration.id === "salesloft" &&
                  integrationsData?.hasSalesloftAccess)) && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <h4 className="mb-2 text-sm font-semibold text-gray-900">
                    Account Linking{" "}
                    {integrationsData?.isManager && "(Optional)"}
                  </h4>
                  <p className="mb-3 text-xs text-gray-600">
                    {selectedIntegration.id === "slack"
                      ? integrationsData?.hasSlackUserId
                        ? "Update your linked Slack account by entering your email"
                        : integrationsData?.isManager
                          ? "Optionally link your Slack account to receive personal notifications"
                          : "Link your Slack account to enable notifications and features"
                      : integrationsData?.hasSalesloftUserId
                        ? "Update your linked Salesloft account by entering your email"
                        : integrationsData?.isManager
                          ? "Optionally link your Salesloft account to track your personal activities"
                          : "Link your Salesloft account to sync your activities"}
                  </p>
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="your.email@company.com"
                      value={
                        selectedIntegration.id === "slack"
                          ? slackEmail
                          : salesloftEmail
                      }
                      onChange={(e) => {
                        if (selectedIntegration.id === "slack") {
                          setSlackEmail(e.target.value);
                        } else {
                          setSalesloftEmail(e.target.value);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (selectedIntegration.id === "slack") {
                            void handleLinkSlack();
                          } else {
                            void handleLinkSalesloft();
                          }
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        if (selectedIntegration.id === "slack") {
                          void handleLinkSlack();
                        } else {
                          void handleLinkSalesloft();
                        }
                      }}
                      disabled={
                        selectedIntegration.id === "slack"
                          ? (linkSlackUserPending ?? !slackEmail)
                          : (linkSalesloftUserPending ?? !salesloftEmail)
                      }
                      className="w-full"
                      size="sm"
                    >
                      {selectedIntegration.id === "slack"
                        ? linkSlackUserPending
                          ? "Linking..."
                          : integrationsData?.hasSlackUserId
                            ? "Update Slack Link"
                            : "Link Slack Account"
                        : linkSalesloftUserPending
                          ? "Linking..."
                          : integrationsData?.hasSalesloftUserId
                            ? "Update Salesloft Link"
                            : "Link Salesloft Account"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Webhook Management for Salesloft (Managers only) */}
              {selectedIntegration.id === "salesloft" ? (
                <SalesloftWebhookSettings
                  isManager={integrationsData?.isManager ?? false}
                  hasSalesloftAccess={
                    integrationsData?.hasSalesloftAccess ?? false
                  }
                  onUpdate={() => void refetchIntegrations()}
                />
              ) : (
                <>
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
                          Real-time updates
                        </p>
                        <p className="text-xs text-gray-500">
                          Receive updates as they happen
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Data Sync
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Contacts</span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">
                          Activities
                        </span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">
                          Opportunities
                        </span>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter className="flex-col gap-x-6 gap-y-4 sm:flex-col">
            <div className="flex w-full gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleCloseSettings}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleCloseSettings}>
                Save Changes
              </Button>
            </div>
            <Button
              variant="outline"
              className="w-full border-red-300 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800"
              onClick={() => {
                if (selectedIntegration) {
                  handleCloseSettings();
                  handleOpenDisconnect(selectedIntegration);
                }
              }}
            >
              Disconnect Integration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={disconnectOpen} onOpenChange={setDisconnectOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Disconnect {selectedIntegration?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              {selectedIntegration?.integrationType === "company" ? (
                <>
                  <p className="font-semibold text-red-600">
                    ⚠️ This is a company-wide integration
                  </p>
                  <p>
                    Disconnecting this integration will affect your entire team.
                    All team members will lose access to{" "}
                    {selectedIntegration?.name} data and functionality.
                  </p>
                  <p>This action will:</p>
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    <li>Stop all data syncing for your team</li>
                    <li>
                      Remove access to {selectedIntegration?.name} features
                    </li>
                    <li>Require re-authentication to reconnect</li>
                  </ul>
                  <p className="font-medium">
                    Are you sure you want to proceed?
                  </p>
                </>
              ) : (
                <>
                  <p>
                    This will permanently disconnect your{" "}
                    {selectedIntegration?.name} integration. You&apos;ll need to
                    reconnect and re-authenticate to use it again.
                  </p>
                  <p className="text-sm">
                    Your data will not be deleted, but syncing will stop
                    immediately.
                  </p>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCloseDisconnect}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleDisconnect()}
              className="bg-red-600 hover:bg-red-700"
            >
              {selectedIntegration?.integrationType === "company"
                ? "Yes, Disconnect for Team"
                : "Disconnect"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
