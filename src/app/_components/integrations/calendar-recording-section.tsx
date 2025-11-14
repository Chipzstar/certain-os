"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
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
import { api } from "~/trpc/react";
import { toast } from "sonner";
import { Loader2, Video, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { errorUtil } from "node_modules/zod/v3/helpers/errorUtil.cjs";
import { logger } from "~/lib/logger";

/**
 * Calendar Recording Section
 * 
 * Allows BDRs to connect their Google Calendar to Recall.ai for automatic
 * meeting recording. Uses Calendar V2 API for webhook-driven bot scheduling.
 */
export function CalendarRecordingSection() {
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  // Query calendar recording status
  const {
    data: recordingStatus,
    isLoading: isLoadingStatus,
    refetch: refetchStatus,
  } = api.integrations.getCalendarRecordingStatus.useQuery(undefined, {
    refetchInterval: false,
  });

  // Mutations
  const { mutate: connectRecording, isPending: isConnecting } =
    api.integrations.connectCalendarForRecording.useMutation({
      onSuccess: (result) => {
        if (result.alreadyConnected) {
          toast.info("Calendar is already connected for recording");
        } else {
          toast.success("Calendar connected for recording successfully!");
        }
        void refetchStatus();
      },
      onError: (error) => {
        if (error.message.includes("Please connect Google Calendar first")) {
          toast.error("Please connect Google Calendar first", {
            description: "You need to connect your Google Calendar before enabling recording",
          });
        } else {
          toast.error("Failed to connect calendar for recording", {
            description: error.message,
          });
        }
      },
    });

  const { mutate: disconnectRecording, isPending: isDisconnecting } =
    api.integrations.disconnectCalendarRecording.useMutation({
      onSuccess: () => {
        toast.success("Calendar recording disconnected successfully");
        setDisconnectOpen(false);
        void refetchStatus();
      },
      onError: (error) => {
        toast.error("Failed to disconnect calendar recording", {
          description: error.message,
        });
        logger.error("Failed to disconnect calendar recording", error);
      },
    });

  const handleConnect = () => {
    void connectRecording({ provider: "google" });
  };

  const handleDisconnect = () => {
    void disconnectRecording();
  };

  const isConnected = recordingStatus?.isConnected ?? false;
  const calendarEmail = recordingStatus?.calendarEmail;
  const isLoading = isLoadingStatus || isConnecting || isDisconnecting;

  return (
    <>
      <div className="mb-6">
        <CustomCard>
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
                <Video className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Automatic Meeting Recording
                  </h3>
                  {isConnected ? (
                    <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-gray-100">
                      Not Connected
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {isConnected
                    ? "Your calendar is connected to Recall.ai. Discovery calls and demos will be automatically recorded."
                    : "Connect your Google Calendar to automatically record all discovery calls and demos with AI-powered meeting bots."}
                </p>
                {isConnected && calendarEmail && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>{calendarEmail}</span>
                  </div>
                )}
                {!isConnected && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Make sure Google Calendar is connected first</p>
                      <p className="mt-1 text-xs text-blue-700">
                        Scroll down to connect Google Calendar if you haven&apos;t already.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="ml-4">
              {isLoading ? (
                <Button disabled>
                  <Loader2 className="h-4 w-4 animate-spin" />
                </Button>
              ) : isConnected ? (
                <Button
                  variant="outline"
                  onClick={() => setDisconnectOpen(true)}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  Disconnect
                </Button>
              ) : (
                <Button onClick={handleConnect} className="gap-2">
                  <Video className="h-4 w-4" />
                  Enable Recording
                </Button>
              )}
            </div>
          </div>
        </CustomCard>
      </div>

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={disconnectOpen} onOpenChange={setDisconnectOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect Calendar Recording?</AlertDialogTitle>
            <AlertDialogDescription>
              This will stop automatic recording of your meetings. All scheduled
              recording bots will be removed from your calendar events.
              <br />
              <br />
              Your calendar connection will remain intact - only the recording
              feature will be disabled.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDisconnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                "Disconnect"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

