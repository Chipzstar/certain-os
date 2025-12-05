"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { toast } from "sonner";
import { api, type RouterOutputs } from "~/trpc/react";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { X, Loader2 } from "lucide-react";
import { logger } from "~/lib/logger";
// Field components available but not used in this form
// import {
//   Field,
//   FieldDescription,
//   FieldError,
//   FieldLabel,
// } from "~/components/ui/field";

interface DraftSettingsFormProps {
  teamId: string;
  initialData?: RouterOutputs["drafts"]["getTeamDraftSettings"];
}

const INTENT_OPTIONS = ["out-of-office", "not-interested", "unclear"] as const;

const draftSettingsSchema = z.object({
  enabled: z.boolean(),
  autoSyncToGmail: z.boolean(),
  sendSlackNotification: z.boolean(),
  draftAfterIncomingEmail: z.boolean(),
  draftAfterCall: z.boolean(),
  draftAfterMeeting: z.boolean(),
  minConfidenceForProspect: z.number().min(0).max(1),
  excludedIntents: z.array(z.string()),
  requireAccountMapping: z.boolean(),
  draftDelayMinutes: z.number().min(0).max(60),
});

export function DraftSettingsForm({
  teamId,
  initialData,
}: DraftSettingsFormProps) {
  const [newIntentInput, setNewIntentInput] = useState("");

  // Fetch current settings with initial data from server
  const { data: settings, refetch: refetchDraftSettings } = api.drafts.getTeamDraftSettings.useQuery(
    { teamId },
    {
      initialData,
    },
  );

  // Update mutation
  const { mutate: updateDraftSettings, isPending } =
    api.drafts.updateTeamDraftSettings.useMutation({
      onSuccess: () => {
        toast.success("Draft settings saved successfully.");
        void refetchDraftSettings();
      },
      onError: (error) => {
        toast.error("Failed to save settings. Please try again.");
        console.error("Error saving settings:", error);
      },
    });

  const form = useForm({
    defaultValues: {
      enabled: initialData?.enabled ?? true,
      autoSyncToGmail: initialData?.autoSyncToGmail ?? true,
      sendSlackNotification: initialData?.sendSlackNotification ?? true,
      draftAfterIncomingEmail: initialData?.draftAfterIncomingEmail ?? true,
      draftAfterCall: initialData?.draftAfterCall ?? true,
      draftAfterMeeting: initialData?.draftAfterMeeting ?? true,
      minConfidenceForProspect: initialData?.minConfidenceForProspect ?? 0.7,
      excludedIntents: initialData?.excludedIntents ?? [],
      requireAccountMapping: initialData?.requireAccountMapping ?? false,
      draftDelayMinutes: initialData?.draftDelayMinutes ?? 5,
    },

    validators: {
      onSubmit: ({ value }) => {
        const result = draftSettingsSchema.safeParse(value);
        if (!result.success) {
          return result.error.formErrors.fieldErrors;
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      logger.info("value", value);
      void updateDraftSettings({
        teamId,
        ...value,
      });
    },
  });

  // Sync form values when settings data changes
  /* React.useEffect(() => {
    if (settings) {
      form.setFieldValue("enabled", settings.enabled ?? true);
      form.setFieldValue("autoSyncToGmail", settings.autoSyncToGmail ?? true);
      form.setFieldValue(
        "sendSlackNotification",
        settings.sendSlackNotification ?? true,
      );
      form.setFieldValue(
        "draftAfterIncomingEmail",
        settings.draftAfterIncomingEmail ?? true,
      );
      form.setFieldValue("draftAfterCall", settings.draftAfterCall ?? true);
      form.setFieldValue(
        "draftAfterMeeting",
        settings.draftAfterMeeting ?? true,
      );
      form.setFieldValue(
        "minConfidenceForProspect",
        settings.minConfidenceForProspect ?? 0.7,
      );
      form.setFieldValue("excludedIntents", settings.excludedIntents ?? []);
      form.setFieldValue(
        "requireAccountMapping",
        settings.requireAccountMapping ?? false,
      );
      form.setFieldValue(
        "draftDelayMinutes",
        settings.draftDelayMinutes ?? 5,
      );
    }
  }, [settings, form]); */

  // Watch enabled field to conditionally show sections
  const [enabled, setEnabled] = React.useState(form.getFieldValue("enabled"));

  React.useEffect(() => {
    const unsubscribe = form.store.subscribe(() => {
      const currentEnabled = form.getFieldValue("enabled");
      if (currentEnabled !== enabled) {
        setEnabled(currentEnabled);
      }
    });
    return unsubscribe;
  }, [form, enabled]);

  const addExcludedIntent = () => {
    const currentIntents = form.getFieldValue("excludedIntents");
    if (
      newIntentInput &&
      !currentIntents.includes(newIntentInput) &&
      INTENT_OPTIONS.includes(newIntentInput as (typeof INTENT_OPTIONS)[number])
    ) {
      form.setFieldValue("excludedIntents", [
        ...currentIntents,
        newIntentInput,
      ]);
      setNewIntentInput("");
    }
  };

  const removeExcludedIntent = (intent: string) => {
    const currentIntents = form.getFieldValue("excludedIntents");
    form.setFieldValue(
      "excludedIntents",
      currentIntents.filter((i) => i !== intent),
    );
  };

  // Use settings or fallback to defaults
  const currentSettings = React.useMemo(
    () =>
      settings ?? {
        id: null,
        teamId,
        bdrId: null,
        enabled: true,
        autoSyncToGmail: true,
        sendSlackNotification: true,
        draftAfterIncomingEmail: true,
        draftAfterCall: true,
        draftAfterMeeting: true,
        minConfidenceForProspect: 0.7,
        excludedIntents: [],
        requireAccountMapping: false,
        writingStyleAnalyzed: false,
        writingStyleSampleCount: 0,
        writingStyleUpdatedAt: null,
        writingStyleProfile: null,
        draftDelayMinutes: 5,
      },
    [settings, teamId],
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Enable Email Drafting</CardTitle>
          <CardDescription>
            Turn email draft generation on or off for your team
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form.Field name="enabled">
            {(field) => (
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor={field.name}>Enable Draft Generation</Label>
                  <p className="text-muted-foreground text-sm">
                    Automatically generate email drafts for BDRs based on
                    incoming emails, calls, and meetings
                  </p>
                </div>
                <Switch
                  id={field.name}
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
              </div>
            )}
          </form.Field>
        </CardContent>
      </Card>

      {enabled && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Trigger Settings</CardTitle>
              <CardDescription>
                Choose when to automatically generate email drafts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form.Field name="draftAfterIncomingEmail">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>
                        Draft After Incoming Email
                      </Label>
                      <p className="text-muted-foreground text-sm">
                        Generate drafts when prospects reply to BDR emails
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="draftAfterCall">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>Draft After Call</Label>
                      <p className="text-muted-foreground text-sm">
                        Generate drafts after sales calls with prospects
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="draftAfterMeeting">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>Draft After Meeting</Label>
                      <p className="text-muted-foreground text-sm">
                        Generate drafts after discovery or demo meetings
                        (post-transcript)
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Prospect Detection</CardTitle>
              <CardDescription>
                Configure how the system identifies genuine prospects
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form.Field name="minConfidenceForProspect">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>
                      Minimum Confidence Threshold:{" "}
                      {Math.round(field.state.value * 100)}%
                    </Label>
                    <p className="text-muted-foreground text-sm">
                      Only generate drafts for emails with this confidence level
                      or higher that they&apos;re from a genuine prospect
                    </p>
                    <Input
                      id={field.name}
                      type="number"
                      min="0"
                      max="1"
                      step="0.1"
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(parseFloat(e.target.value) || 0)
                      }
                      onBlur={field.handleBlur}
                      className="w-full"
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="excludedIntents">
                {(field) => {
                  const excludedIntents = field.state.value;
                  return (
                    <div className="space-y-2">
                      <Label>Excluded Email Intents</Label>
                      <p className="text-muted-foreground text-sm">
                        Don&apos;t generate drafts for emails with these intents
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {excludedIntents.map((intent) => (
                          <Badge
                            key={intent}
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
                            {intent}
                            <button
                              type="button"
                              onClick={() => removeExcludedIntent(intent)}
                              className="ml-1 hover:opacity-70"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Select intent to exclude..."
                          value={newIntentInput}
                          onChange={(e) => setNewIntentInput(e.target.value)}
                          list="intent-options"
                          className="flex-1"
                        />
                        <datalist id="intent-options">
                          {INTENT_OPTIONS.map((intent) => (
                            <option key={intent} value={intent} />
                          ))}
                        </datalist>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={addExcludedIntent}
                          disabled={
                            !newIntentInput ||
                            excludedIntents.includes(newIntentInput) ||
                            !INTENT_OPTIONS.includes(
                              newIntentInput as (typeof INTENT_OPTIONS)[number],
                            )
                          }
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  );
                }}
              </form.Field>

              <form.Field name="requireAccountMapping">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>
                        Require Account Mapping
                      </Label>
                      <p className="text-muted-foreground text-sm">
                        Only generate drafts if the email is mapped to a CRM
                        account
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery Settings</CardTitle>
              <CardDescription>
                Configure how drafts are delivered to BDRs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form.Field name="autoSyncToGmail">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>
                        Auto-Sync to Gmail Drafts
                      </Label>
                      <p className="text-muted-foreground text-sm">
                        Automatically create drafts in BDR&apos;s Gmail Drafts
                        folder
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="sendSlackNotification">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={field.name}>Slack Notifications</Label>
                      <p className="text-muted-foreground text-sm">
                        Send Slack notifications when drafts are created
                      </p>
                    </div>
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field name="draftDelayMinutes">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>
                      Draft Delay: {field.state.value} minutes
                    </Label>
                    <p className="text-muted-foreground text-sm">
                      Wait this many minutes after trigger event before
                      generating draft (allows for manual responses)
                    </p>
                    <Input
                      id={field.name}
                      type="number"
                      min="0"
                      max="60"
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(parseInt(e.target.value) || 0)
                      }
                      onBlur={field.handleBlur}
                      className="w-full"
                    />
                  </div>
                )}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Writing Style</CardTitle>
              <CardDescription>
                AI analyzes BDR writing patterns to match their voice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-4">
                <p className="text-muted-foreground text-sm">
                  Writing style analysis runs automatically when a BDR&apos;s
                  first draft is generated. The system analyzes up to 300 of
                  their past sent emails to learn their unique writing style,
                  including tone, vocabulary, greetings, closings, and common
                  phrases.
                </p>
                {currentSettings.writingStyleAnalyzed && (
                  <p className="text-muted-foreground mt-2 text-sm">
                    <strong>Status:</strong> Writing style analyzed (
                    {currentSettings.writingStyleSampleCount} emails analyzed)
                    {currentSettings.writingStyleUpdatedAt && (
                      <span>
                        {" "}
                        - Last updated:{" "}
                        {new Date(
                          currentSettings.writingStyleUpdatedAt,
                        ).toLocaleDateString()}
                      </span>
                    )}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={form.state.isSubmitting || isPending}
          className="flex-1"
        >
          {form.state.isSubmitting || isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Settings"
          )}
        </Button>
      </div>
    </form>
  );
}
