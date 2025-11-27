"use client";

import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";

interface SalesloftWebhookSettingsProps {
  isManager: boolean;
  hasSalesloftAccess: boolean;
  onUpdate: () => void;
}

export function SalesloftWebhookSettings({
  isManager,
  hasSalesloftAccess,
  onUpdate,
}: SalesloftWebhookSettingsProps) {
  // Only fetch webhook status if user is manager and has Salesloft access
  const { data: webhookStatus, refetch: refetchWebhookStatus } = api.integrations.getSalesloftWebhookStatus.useQuery(
    undefined,
    {
      enabled: isManager && hasSalesloftAccess,
    }
  );

  const { mutateAsync: updateWebhookSubscription, isPending: updateWebhookPending } =
    api.integrations.updateSalesloftWebhookSubscription.useMutation({
      onSuccess: () => {
        toast.success("Webhook subscription updated successfully");
        void refetchWebhookStatus();
        onUpdate();
      },
      onError: (error: { message: string }) => {
        toast.error(`Failed to update webhook: ${error.message}`);
      },
    });

  const { mutateAsync: deleteWebhookSubscription, isPending: deleteWebhookPending } =
    api.integrations.deleteSalesloftWebhookSubscription.useMutation({
      onSuccess: () => {
        toast.success("Webhook subscriptions deleted successfully");
        void refetchWebhookStatus();
        onUpdate();
      },
      onError: (error: { message: string }) => {
        toast.error(`Failed to delete webhook: ${error.message}`);
      },
    });

  // Don't render if not manager or no Salesloft access
  if (!isManager || !hasSalesloftAccess) {
    return null;
  }

  return (
    <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
      <h4 className="mb-2 text-sm font-semibold text-gray-900">
        Webhook Subscriptions
      </h4>
      <p className="mb-3 text-xs text-gray-600">
        Manage real-time webhook subscriptions for call data records.
        Webhooks enable instant processing of call events.
      </p>
      {webhookStatus?.hasWebhooks ? (
        <div className="space-y-3">
          <div className="rounded-md bg-white p-3">
            <div className="mb-2 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-medium text-gray-900">
                Webhooks Active
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs text-gray-600">
              {Object.keys(webhookStatus.subscriptions).map(
                (eventType) => (
                  <div key={eventType} className="flex items-center gap-2">
                    <span className="font-mono text-xs">
                      {eventType}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500">
                      ID: {webhookStatus.subscriptions[eventType]?.id}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                void updateWebhookSubscription();
              }}
              disabled={updateWebhookPending || deleteWebhookPending}
              className="flex-1"
              size="sm"
              variant="outline"
            >
              {updateWebhookPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Update Webhook"
              )}
            </Button>
            <Button
              onClick={() => {
                if (
                  confirm(
                    "Are you sure you want to delete all webhook subscriptions? This will disable real-time processing."
                  )
                ) {
                  void deleteWebhookSubscription();
                }
              }}
              disabled={updateWebhookPending || deleteWebhookPending}
              className="flex-1"
              size="sm"
              variant="outline"
            >
              {deleteWebhookPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete Webhooks"
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="rounded-md bg-amber-50 p-3">
            <div className="mb-1 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-sm font-medium text-gray-900">
                No Webhooks Configured
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-600">
              Webhooks are not set up. Update to create webhook
              subscriptions for real-time call processing.
            </p>
          </div>
          <Button
            onClick={() => {
              void updateWebhookSubscription();
            }}
            disabled={updateWebhookPending}
            className="w-full"
            size="sm"
          >
            {updateWebhookPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Create Webhooks"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

