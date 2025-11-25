"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Loader2, Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { toast } from "sonner";
import { api } from "~/trpc/react";
import { AGENT_TYPE_LABELS, SCOPE_LABELS } from "~/lib/types/agent-actions";

const triggerAgentSchema = z.object({
  agentType: z.enum(
    ["email_sync", "meeting_sync", "call_sync", "salesforce_sync", "slack_bot"],
    {
      required_error: "Please select an agent type",
    },
  ),
  scope: z.enum(["bdr", "team", "company"], {
    required_error: "Please select a scope",
  }),
  scopeId: z.string().min(1, "Scope ID is required"),
});

interface TriggerAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TriggerAgentModal({
  open,
  onOpenChange,
}: TriggerAgentModalProps) {
  // Get current user's team info for default values
  const { data: teamMembers } = api.teams.getTeamMembers.useQuery(undefined, {
    enabled: open,
  });

  // Mutation for triggering agent
  const triggerMutation = api.agents.rerunAgent.useMutation({
    onSuccess: (result) => {
      toast.success("Agent triggered successfully", {
        description: `Run ID: ${result.runId}`,
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Failed to trigger agent", {
        description: error.message,
      });
    },
  });

  const form = useForm({
    defaultValues: {
      agentType: "email_sync" as
        | "email_sync"
        | "meeting_sync"
        | "call_sync"
        | "salesforce_sync"
        | "slack_bot",
      scope: "bdr" as "bdr" | "team" | "company",
      scopeId: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = triggerAgentSchema.safeParse(value);
        if (!result.success) {
          return result.error.formErrors.fieldErrors;
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      await triggerMutation.mutateAsync(value);
    },
  });

  // Watch scope value using subscribe pattern
  const [scopeValue, setScopeValue] = React.useState<"bdr" | "team" | "company">("bdr");

  React.useEffect(() => {
    const unsubscribe = form.store.subscribe(() => {
      const currentScope = form.getFieldValue("scope");
      if (currentScope !== scopeValue) {
        setScopeValue(currentScope);
      }
    });
    return unsubscribe;
  }, [form, scopeValue]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Trigger Agent Run</DialogTitle>
          <DialogDescription>
            Manually trigger an AI agent to process data. This is useful for
            testing and demos.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-6"
        >
          <FieldGroup>
            {/* Agent Type */}
            <form.Field name="agentType">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Agent Type</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(
                          value as
                            | "email_sync"
                            | "meeting_sync"
                            | "call_sync"
                            | "salesforce_sync"
                            | "slack_bot",
                        )
                      }
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select agent type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email_sync">
                          {AGENT_TYPE_LABELS.email_sync}
                        </SelectItem>
                        <SelectItem value="meeting_sync">
                          {AGENT_TYPE_LABELS.meeting_sync}
                        </SelectItem>
                        <SelectItem value="call_sync">
                          {AGENT_TYPE_LABELS.call_sync}
                        </SelectItem>
                        <SelectItem value="salesforce_sync">
                          {AGENT_TYPE_LABELS.salesforce_sync}
                        </SelectItem>
                        <SelectItem value="slack_bot">
                          {AGENT_TYPE_LABELS.slack_bot}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldDescription>The type of agent to run</FieldDescription>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Scope */}
            <form.Field name="scope">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Scope</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as "bdr" | "team" | "company")
                      }
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select scope" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bdr">
                          {SCOPE_LABELS.bdr} - Individual user
                        </SelectItem>
                        <SelectItem value="team">
                          {SCOPE_LABELS.team} - Entire team
                        </SelectItem>
                        <SelectItem value="company">
                          {SCOPE_LABELS.company} - Company-wide
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      The scope at which to run the agent
                    </FieldDescription>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Scope ID */}
            <form.Field name="scopeId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      {scopeValue === "bdr"
                        ? "BDR User ID"
                        : scopeValue === "team"
                        ? "Team ID"
                        : "Company ID"}
                    </FieldLabel>
                    {scopeValue === "bdr" && teamMembers ? (
                      <Select
                        value={field.state.value}
                        onValueChange={(value) => field.handleChange(value)}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Select a team member" />
                        </SelectTrigger>
                        <SelectContent>
                          {teamMembers.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name} ({member.email})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder={
                          scopeValue === "bdr"
                            ? "Enter BDR user ID"
                            : scopeValue === "team"
                            ? "Enter team ID"
                            : "Enter company ID"
                        }
                        aria-invalid={isInvalid}
                      />
                    )}
                    <FieldDescription>
                      {scopeValue === "bdr"
                        ? "The specific BDR user for whom to run the agent"
                        : scopeValue === "team"
                        ? "The team ID to run the agent for"
                        : "The company ID to run the agent for"}
                    </FieldDescription>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={form.state.isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={form.state.isSubmitting}>
              {form.state.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Triggering...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Trigger Agent
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
