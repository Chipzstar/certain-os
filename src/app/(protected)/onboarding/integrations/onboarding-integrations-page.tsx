"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Progress } from "~/components/ui/progress";
import { CheckCircle, ExternalLink, Loader2, Video } from "lucide-react";
import { api } from "~/trpc/react";
import { toast } from "sonner";
import Image from "next/image";
import { logger } from "~/lib/logger";

interface Integration {
  id:
    | "gmail"
    | "calendar"
    | "salesforce"
    | "slack"
    | "hubspot"
    | "zoom"
    | "salesloft"
    | "recording";
  name: string;
  icon?: string;
  iconComponent?: React.ReactNode;
  iconBg: string;
  description: string;
  required: boolean;
}

const requiredIntegrations: Integration[] = [
  {
    id: "gmail",
    name: "Gmail",
    icon: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg",
    iconBg: "bg-red-50",
    description: "Sync your email conversations and track engagement",
    required: true,
  },
  {
    id: "calendar",
    name: "Google Calendar",
    icon: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg",
    iconBg: "bg-blue-50",
    description: "Track your meetings and schedule management",
    required: true,
  },
  {
    id: "recording",
    name: "Meeting Recording",
    iconComponent: <Video className="h-6 w-6 text-white" />,
    iconBg: "bg-gradient-to-br from-blue-500 to-blue-600",
    description: "Automatically record and transcribe your meetings with AI",
    required: false,
  },
  {
    id: "salesforce",
    name: "Salesforce",
    icon: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg",
    iconBg: "bg-orange-50",
    description: "Sync contacts and opportunities from your CRM",
    required: false,
  },
  {
    id: "slack",
    name: "Slack",
    icon: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Slack_icon_2019.svg",
    iconBg: "bg-purple-50",
    description: "Sync your Slack messages and channels",
    required: true,
  },
  // {
  //   id: "zoom",
  //   name: "Zoom",
  //   icon: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Zoom_Communications_Logo.svg",
  //   iconBg: "bg-indigo-50",
  //   description: "Track your meetings and participants",
  //   required: false,
  // },
  {
    id: "salesloft",
    name: "Salesloft",
    icon: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Salesloft-logo.png",
    iconBg: "bg-green-50",
    description: "Sync call data and activity history",
    required: true,
  },
];

export function OnboardingIntegrationsPage({
  environment,
}: {
  environment: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [slackEmail, setSlackEmail] = useState("");
  const [salesloftEmail, setSalesloftEmail] = useState("");

  const { data: progress, refetch } = api.onboarding.getProgress.useQuery();
  const {
    mutateAsync: completeOnboarding,
    isPending: completeOnboardingPending,
  } = api.onboarding.completeOnboarding.useMutation({
    onSuccess: () => {
      toast.success("Onboarding completed! Welcome to CertainAI");
      router.replace("/");
    },
    onError: (error) => {
      toast.error("Failed to complete onboarding");
      console.error("Completion error:", error);
    },
  });
  const connectIntegration = api.onboarding.connectIntegration.useMutation();
  const disconnectIntegration =
    api.onboarding.disconnectIntegration.useMutation();
  const { mutateAsync: linkSlackUser, isPending: linkSlackUserPending } =
    api.onboarding.linkSlackUser.useMutation();
  const {
    mutateAsync: linkSalesloftUser,
    isPending: linkSalesloftUserPending,
  } = api.onboarding.linkSalesloftUser.useMutation();

  // Calendar Recording Logic
  const { data: recordingStatus, refetch: refetchRecordingStatus } =
    api.integrations.getCalendarRecordingStatus.useQuery();
  const { mutateAsync: connectRecording, isPending: connectRecordingPending } =
    api.integrations.connectCalendarForRecording.useMutation({
      onSuccess: () => {
        toast.success("Meeting recording enabled successfully!");
        void refetchRecordingStatus();
      },
      onError: (error) => {
        toast.error("Failed to enable recording", {
          description: error.message,
        });
      },
    });
  const {
    mutateAsync: disconnectRecording,
    isPending: disconnectRecordingPending,
  } = api.integrations.disconnectCalendarRecording.useMutation({
    onSuccess: () => {
      toast.success("Meeting recording disabled");
      void refetchRecordingStatus();
    },
    onError: (error) => {
      toast.error("Failed to disable recording", {
        description: error.message,
      });
    },
  });

  // Handle OAuth callback results
  useEffect(() => {
    const connected = searchParams.get("connected");
    const error = searchParams.get("error");

    if (connected) {
      toast.success(`Successfully connected to ${connected}`);
      void refetch();
      // Clean up URL
      router.replace("/onboarding/integrations");
    } else if (error) {
      toast.error(`Failed to connect: ${error}`);
      // Clean up URL
      router.replace("/onboarding/integrations");
    }
  }, [searchParams, refetch, router]);

  const handleConnect = async (integration: Integration) => {
    try {
      // Special handling for Salesforce - check if company-level integration already exists
      if (integration.id === "salesforce") {
        if (progress?.hasSalesforceAccess) {
          toast.info("Salesforce is already connected for your company");
          return;
        }

        if (!progress?.isManager) {
          toast.error(
            "Only team managers can connect Salesforce for the company",
          );
          return;
        }
      }

      // Special handling for Slack - check if company-level integration already exists
      if (integration.id === "slack") {
        if (progress?.hasSlackAccess) {
          toast.info("Slack is already connected for your company");
          return;
        }

        if (!progress?.isManager) {
          toast.error("Only team managers can connect Slack for the company");
          return;
        }
      }

      // Special handling for Salesloft - check if company-level integration already exists
      if (integration.id === "salesloft") {
        if (progress?.hasSalesloftAccess) {
          toast.info("Salesloft is already connected for your company");
          return;
        }

        if (!progress?.isManager) {
          toast.error(
            "Only team managers can connect Salesloft for the company",
          );
          return;
        }
      }

      // Special handling for Meeting Recording
      if (integration.id === "recording") {
        await connectRecording({ provider: "google" });
        return;
      }

      toast.info(`Connecting to ${integration.name}...`);

      // Each integration has its own OAuth flow
      const oauthUrl = `/api/oauth/${integration.id}`;
      window.location.href = oauthUrl;
    } catch (error) {
      toast.error(`Failed to connect to ${integration.name}`);
      console.error("Connection error:", error);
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
      toast.success(`Successfully linked Slack account!`);
      setSlackEmail("");
      void refetch();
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
      toast.success(`Successfully linked Salesloft account!`);
      setSalesloftEmail("");
      void refetch();
    } catch (error) {
      // Error is already shown by tRPC error handler
      console.error("Salesloft linking error:", error);
    }
  };

  const handleDisconnect = async (integration: Integration) => {
    if (integration.id === "recording") {
      try {
        await disconnectRecording();
      } catch (error) {
        console.error("Recording disconnection error:", error);
      }
      return;
    }

    try {
      await disconnectIntegration.mutateAsync({
        provider: integration.id,
      });

      toast.success(`Disconnected from ${integration.name}`);
      void refetch();
    } catch (error) {
      toast.error(`Failed to disconnect from ${integration.name}`);
      console.error("Disconnection error:", error);
    }
  };

  const handleCompleteSetup = async () => {
    if (!progress) return;

    if (progress.connectedCount < progress.totalRequired) {
      toast.error(
        `Please connect all required integrations (${progress.connectedCount}/${progress.totalRequired})`,
      );
      return;
    }

    try {
      await completeOnboarding();
    } catch (error) {
      toast.error("Failed to complete onboarding");
      console.error("Completion error:", error);
    }
  };

  const handleSkipForNow = () => {
    router.push("/meetings");
  };

  if (!progress) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 py-8">
      <div className="mx-auto my-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Connect Your Tools
          </h1>
          <p className="mb-6 text-lg text-gray-600">
            Connect your essential tools to get started with CertainAI
          </p>

          {/* Progress */}
          <div className="mx-auto max-w-md">
            <div className="mb-2 flex justify-between text-sm text-gray-600">
              <span>Progress</span>
              <span>
                {progress.connectedCount} of {progress.totalRequired} connected
              </span>
            </div>
            <Progress value={progress.progress} className="h-2" />
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requiredIntegrations.map((integration) => {
            // Only show recording if calendar is connected
            if (
              integration.id === "recording" &&
              !progress.connectedIntegrations.includes("calendar")
            ) {
              return null;
            }

            const isRecording = integration.id === "recording";
            const isConnected = isRecording
              ? recordingStatus?.isConnected
              : (progress.connectedIntegrations as string[]).includes(
                  integration.id,
                );

            const isConnecting = isRecording
              ? connectRecordingPending
              : connectIntegration.isPending;

            // Special handling for Salesforce
            const isSalesforce = integration.id === "salesforce";
            const canConnectSalesforce = Boolean(
              progress.isManager && !progress.hasSalesforceAccess,
            );
            const salesforceAlreadyConnected = Boolean(
              isSalesforce && progress.hasSalesforceAccess,
            );
            const salesforceNotManager =
              isSalesforce &&
              !progress.isManager &&
              !progress.hasSalesforceAccess;

            // Special handling for Slack
            const isSlack = integration.id === "slack";
            const hasSlackWorkspace = Boolean(progress.hasSlackAccess);
            const hasSlackUserId = Boolean(progress.hasSlackUserId);
            const needsSlackLinking =
              isSlack && hasSlackWorkspace && !hasSlackUserId;
            const canConnectSlackWorkspace = Boolean(
              progress.isManager && !hasSlackWorkspace,
            );
            const slackNotManager =
              isSlack && !progress.isManager && !hasSlackWorkspace;

            // Special handling for Salesloft
            const isSalesloft = integration.id === "salesloft";
            const hasSalesloftWorkspace = Boolean(progress.hasSalesloftAccess);
            const hasSalesloftUserId = Boolean(progress.hasSalesloftUserId);
            const needsSalesloftLinking =
              isSalesloft && hasSalesloftWorkspace && !hasSalesloftUserId;
            const canConnectSalesloftWorkspace = Boolean(
              progress.isManager && !hasSalesloftWorkspace,
            );
            const salesloftNotManager =
              isSalesloft && !progress.isManager && !hasSalesloftWorkspace;

            return (
              <Card key={integration.id} className="relative">
                <CardHeader className="pb-4">
                  <div className="mb-2 flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${integration.iconBg}`}
                    >
                      {integration.iconComponent ?? (
                        <Image
                          src={integration.icon!}
                          alt={integration.name}
                          width={24}
                          height={24}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {integration.name}
                      </CardTitle>
                      {integration.required && (
                        <span className="text-xs font-medium text-orange-600">
                          Required{"\u00A0"}
                        </span>
                      )}
                      {(isSalesforce || isSlack || isSalesloft) && (
                        <span className="text-xs font-medium text-blue-600">
                          Company-wide
                        </span>
                      )}
                    </div>
                    {(isConnected ?? salesforceAlreadyConnected) && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                  <CardDescription className="text-sm">
                    {isSalesforce && salesforceAlreadyConnected
                      ? "Connected by your team manager - ready to use"
                      : isSalesforce && salesforceNotManager
                        ? "Your team manager needs to connect this for the company"
                        : isSlack && isConnected
                          ? "Workspace connected - ready to use"
                          : isSlack && needsSlackLinking
                            ? "Link your Slack account using your email"
                            : isSlack && slackNotManager
                              ? "Your team manager needs to connect the workspace first"
                              : isSalesloft && isConnected
                                ? "Workspace connected - ready to use"
                                : isSalesloft && needsSalesloftLinking
                                  ? "Link your Salesloft account using your email"
                                  : isSalesloft && salesloftNotManager
                                    ? "Your team manager needs to connect Salesloft first"
                                    : integration.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  {isConnected || salesforceAlreadyConnected ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        {isSalesforce || isSlack || isSalesloft
                          ? "Connected (Company)"
                          : "Connected"}
                      </div>
                      {!isSalesforce && !isSlack && !isSalesloft && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (isRecording) {
                              void disconnectRecording();
                            } else {
                              void handleDisconnect(integration);
                            }
                          }}
                          disabled={
                            isRecording
                              ? disconnectRecordingPending
                              : disconnectIntegration.isPending
                          }
                          className="w-full"
                        >
                          {isRecording ? (
                            disconnectRecordingPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Disable Recording"
                            )
                          ) : disconnectIntegration.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Disconnect"
                          )}
                        </Button>
                      )}
                    </div>
                  ) : needsSlackLinking ? (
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
                        disabled={linkSlackUserPending || !slackEmail}
                        className="w-full"
                      >
                        {linkSlackUserPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Link Slack Account"
                        )}
                      </Button>
                    </div>
                  ) : needsSalesloftLinking ? (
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
                        disabled={linkSalesloftUserPending || !salesloftEmail}
                        className="w-full"
                      >
                        {linkSalesloftUserPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Link Salesloft Account"
                        )}
                      </Button>
                    </div>
                  ) : salesforceNotManager ||
                    slackNotManager ||
                    salesloftNotManager ? (
                    <div className="space-y-2">
                      <div className="text-center text-sm text-gray-500">
                        Ask your team manager to connect
                      </div>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleConnect(integration)}
                      disabled={
                        isConnecting ||
                        (isSalesforce && !canConnectSalesforce) ||
                        (isSlack && !canConnectSlackWorkspace) ||
                        (isSalesloft && !canConnectSalesloftWorkspace)
                      }
                      className="w-full"
                    >
                      {isConnecting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          {isRecording ? "Enable Recording" : isSalesforce || isSlack || isSalesloft
                            ? "Connect for Company"
                            : "Connect"}
                          {!isRecording && (
                            <ExternalLink className="ml-2 h-4 w-4" />
                          )}
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          {environment !== "prd" && (
            <Button
              variant="outline"
              onClick={handleSkipForNow}
              className="sm:order-2"
            >
              Skip for now
            </Button>
          )}
          <Button
            onClick={handleCompleteSetup}
            disabled={
              progress.connectedCount < progress.totalRequired ||
              completeOnboardingPending
            }
            className="sm:order-1"
          >
            {completeOnboardingPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Complete Setup
          </Button>
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help? Contact your manager or{" "}
            <a
              href="mailto:support@withcertain.ai"
              className="text-blue-600 hover:underline"
            >
              support@withcertain.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
