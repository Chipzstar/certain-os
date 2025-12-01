"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { LogarithmicSlider } from "~/components/ui/logarithmic-slider";
import { Switch } from "~/components/ui/switch";
import { Button } from "~/components/ui/button";
import { toast } from "sonner";
import { api, type RouterOutputs } from "~/trpc/react";
import { useCallback, useState } from "react";

interface BriefPreferencesFormProps {
  teamId: string;
  initialData?: RouterOutputs["briefPreferences"]["get"];
}

export function BriefPreferencesForm({ teamId, initialData }: BriefPreferencesFormProps) {
  const [deliveryTimingMinutes, setDeliveryTimingMinutes] = useState(
    initialData?.deliveryTimingMinutes ?? 60,
  );
  const [enableSlackNotification, setEnableSlackNotification] = useState(
    initialData?.enableSlackNotification ?? true,
  );
  // Fetch current preferences with initial data from server
  const { data: preferences, isLoading } = api.briefPreferences.get.useQuery(
    { teamId },
    {
      initialData,
    },
  );

  // Update mutation
  const updateMutation = api.briefPreferences.update.useMutation({
    onSuccess: () => {
      toast.success("Brief preferences saved successfully.");
    },
    onError: (error) => {
      toast.error("Failed to save preferences. Please try again.");
      console.error("Error saving preferences:", error);
    },
  });

  // Reset mutation
  const resetMutation = api.briefPreferences.reset.useMutation({
    onSuccess: () => {
      toast.success("Brief preferences reset to defaults.");
      // Refetch preferences to get updated values
      void api.useUtils().briefPreferences.get.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to reset preferences. Please try again.");
      console.error("Error resetting preferences:", error);
    },
  });

  const savePreferences = useCallback(() => {
    updateMutation.mutate({
      deliveryTimingMinutes: deliveryTimingMinutes,
      enableSlackNotification: enableSlackNotification,
      enableEmailNotification: false,
      teamId: teamId,
    });
  }, [deliveryTimingMinutes, enableSlackNotification, teamId, updateMutation]);

  const resetPreferences = () => {
    resetMutation.mutate({
      teamId: preferences?.teamId ?? undefined,
    });
  };

  const formatDeliveryTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} hour${hours > 1 ? "s" : ""}`;
    }
    return `${hours} hour${hours > 1 ? "s" : ""} ${remainingMinutes} minutes`;
  };

  // Define marks for logarithmic slider
  const sliderMarks = [
    { value: 10, label: "10 min" },
    { value: 30, label: "30 min" },
    { value: 60, label: "60 min" },
    { value: 90, label: "90 min" },
    { value: 120, label: "2 hours" },
  ];

  if (isLoading || !preferences) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-gray-600">Loading preferences...</p>
      </div>
    );
  }

  const isSaving = updateMutation.isPending || resetMutation.isPending;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Delivery Timing</CardTitle>
          <CardDescription>
            Choose when to receive meeting briefs before your scheduled meetings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="delivery-timing">
                Deliver briefs{" "}
                {formatDeliveryTime(deliveryTimingMinutes)} before
                meeting
              </Label>
            </div>
            <div className="space-y-2">
              <LogarithmicSlider
                id="delivery-timing"
                value={[deliveryTimingMinutes]}
                onValueChange={(value: number[]) => {
                  const newValue = value[0];
                  if (newValue) {
                    setDeliveryTimingMinutes(newValue);
                  }
                }}
                marks={sliderMarks}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                {sliderMarks.map((mark) => (
                  <span key={mark.value}>{mark.label}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-muted rounded-lg p-4">
            <p className="text-muted-foreground text-sm">
              Briefs are generated automatically and delivered at your preferred
              time. The system checks every 10 minutes for upcoming meetings.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>
            Choose how you want to receive meeting brief notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="slack-notifications">Slack Notifications</Label>
              <p className="text-muted-foreground text-sm">
                Receive meeting briefs via Slack direct message
              </p>
            </div>
            <Switch
              id="slack-notifications"
              checked={preferences.enableSlackNotification}
              onCheckedChange={(checked: boolean) => {
                setEnableSlackNotification(checked);
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>
            See when your next brief will be delivered
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted space-y-2 rounded-lg p-4">
            <p className="text-muted-foreground text-sm font-medium">
              Example:
            </p>
            <p className="text-muted-foreground text-sm">
              If you have a meeting at{" "}
              <span className="font-medium">2:00 PM</span>, you will receive the
              brief at{" "}
              <span className="font-medium">
                {new Date(
                  new Date().setHours(14, 0, 0, 0) -
                    preferences.deliveryTimingMinutes * 60 * 1000,
                ).toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </span>
              .
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          onClick={savePreferences}
          disabled={isSaving}
          className="flex-1"
        >
          {updateMutation.isPending ? "Saving..." : "Save Preferences"}
        </Button>
        <Button
          onClick={resetPreferences}
          disabled={isSaving}
          variant="outline"
          className="flex-1"
        >
          {resetMutation.isPending ? "Resetting..." : "Reset to Defaults"}
        </Button>
      </div>
    </div>
  );
}
