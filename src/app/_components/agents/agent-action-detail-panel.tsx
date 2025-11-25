"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Database,
  MessageSquare,
  Lightbulb,
  Phone,
  Video,
  ChevronDown,
  ChevronRight,
  Play,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { api } from "~/trpc/react";
import { toast } from "sonner";
import {
  type AgentRunSummary,
  AGENT_TYPE_LABELS,
  STATUS_CONFIG,
  SCOPE_LABELS,
} from "~/lib/types/agent-actions";
import { cn, labelize, safeJsonParse } from "~/lib/utils";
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
import { logger } from "~/lib/logger";

interface AgentActionDetailPanelProps {
  run: AgentRunSummary;
}

// Helper to format JSON with syntax highlighting
function JsonDisplay({ data }: { data: string }) {
  if (!data) return <p className="text-sm text-gray-500 italic">No metadata</p>;

  try {
    const parsed = safeJsonParse(data, {});
    return (
      <pre className="text-xs bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
        {JSON.stringify(parsed, null, 2)}
      </pre>
    );
  } catch (error: unknown) {
    logger.error("Error parsing JSON:", error);
    return (
      <pre className="text-xs bg-gray-100 text-gray-800 p-4 rounded-lg overflow-x-auto">
        {data}
      </pre>
    );
  }
}

export function AgentActionDetailPanel({ run }: AgentActionDetailPanelProps) {
  const [showRerunDialog, setShowRerunDialog] = useState(false);

  // Fetch detailed run information
  const { data: details, isLoading: isLoadingDetails } =
    api.agents.getAgentRunDetails.useQuery({
      runId: run.id,
    });

  // Fetch linked actions
  const { data: linkedActions, isLoading: isLoadingActions } =
    api.agents.getLinkedActions.useQuery({
      runId: run.id,
    });

  // Rerun agent mutation
  const rerunMutation = api.agents.rerunAgent.useMutation({
    onSuccess: (result) => {
      toast.success("Agent triggered successfully", {
        description: `Run ID: ${result.runId}`,
      });
      setShowRerunDialog(false);
    },
    onError: (error) => {
      toast.error("Failed to trigger agent", {
        description: error.message,
      });
    },
  });

  const handleRerun = () => {
    rerunMutation.mutate({
      agentType: run.agentType,
      scope: run.scope,
      scopeId: run.scopeId ?? "",
    });
  };

  const isLoading = isLoadingDetails || isLoadingActions;

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header Section */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {AGENT_TYPE_LABELS[run.agentType] ?? run.agentType}
            </h3>
            <p className="text-sm text-gray-500">
              Run ID: <code className="text-xs bg-gray-100 px-2 py-1 rounded">{run.id}</code>
            </p>
          </div>
          <Button
            onClick={() => setShowRerunDialog(true)}
            disabled={rerunMutation.isPending}
            size="sm"
            className="gap-2"
          >
            {rerunMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Re-run Agent
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Loading details...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Run Information */}
            <Card className="p-4 space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Run Information
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <Badge
                    variant="outline"
                    className={cn(
                      "flex items-center gap-1.5 w-fit",
                      STATUS_CONFIG[run.status]?.color,
                    )}
                  >
                    {run.status === "running" && <Activity className="h-3 w-3 animate-pulse" />}
                    {run.status === "completed" && <CheckCircle className="h-3 w-3" />}
                    {run.status === "failed" && <XCircle className="h-3 w-3" />}
                    {run.status === "partial" && <AlertCircle className="h-3 w-3" />}
                    {STATUS_CONFIG[run.status]?.label ?? run.status}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Scope</p>
                  <p className="text-sm font-medium text-gray-900">
                    {SCOPE_LABELS[run.scope] ?? run.scope}
                    {run.scopeUserName && (
                      <span className="text-gray-500 ml-2">({run.scopeUserName})</span>
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Started At</p>
                  <p className="text-sm text-gray-900">
                    {format(new Date(run.startedAt), "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>

                {run.completedAt && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Completed At</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(run.completedAt), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500 mb-1">Duration</p>
                  <p className="text-sm text-gray-900">
                    {run.duration
                      ? `${Math.floor(run.duration / 60)}m ${run.duration % 60}s`
                      : run.status === "running"
                      ? "In progress..."
                      : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Items Processed</p>
                  <p className="text-sm font-medium text-gray-900">
                    {run.itemsProcessed}
                    {run.itemsFailed > 0 && (
                      <span className="text-red-600 ml-2">({run.itemsFailed} failed)</span>
                    )}
                  </p>
                </div>
              </div>

              {run.errorMessage && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-xs font-medium text-red-900 mb-1">Error Message</p>
                  <p className="text-sm text-red-700">{run.errorMessage}</p>
                </div>
              )}

              {details?.metadata && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-gray-700 mb-2">Metadata</p>
                  <JsonDisplay data={details.metadata} />
                </div>
              )}
            </Card>

            {/* Linked Actions */}
            {linkedActions && (
              <Card className="p-4">
                <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Linked Actions
                  <span className="text-xs text-gray-500 font-normal">
                    (within ±5 minutes of run)
                  </span>
                </h4>

                <Accordion type="multiple" className="w-full">
                  {/* Salesforce Notes */}
                  <AccordionItem value="salesforce-notes">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">Salesforce Notes</span>
                        <Badge variant="secondary">
                          {linkedActions.salesforceNotes.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.salesforceNotes.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No notes created</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.salesforceNotes.map((note) => (
                            <div
                              key={note.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <p className="text-sm font-medium text-gray-900 mb-1">
                                {note.title}
                              </p>
                              <p className="text-xs text-gray-600 line-clamp-2">
                                {note.content}
                              </p>
                              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                <Badge variant="outline" className="text-xs">
                                  {labelize(note.noteType)}
                                </Badge>
                                <span>•</span>
                                <span>
                                  {format(new Date(note.createdAt), "MMM d, h:mm a")}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* CRM Actions */}
                  <AccordionItem value="crm-actions">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4 text-purple-600" />
                        <span className="font-medium">CRM Actions</span>
                        <Badge variant="secondary">{linkedActions.crmActions.length}</Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.crmActions.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No CRM actions</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.crmActions.map((action) => (
                            <div
                              key={action.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <div className="flex items-start justify-between mb-2">
                                <p className="text-sm font-medium text-gray-900">
                                  {action.contactName ?? action.contactEmail}
                                </p>
                                <Badge variant="outline" className="text-xs">
                                  {labelize(action.triggerType)}
                                </Badge>
                              </div>
                              <div className="space-y-1 text-xs text-gray-600">
                                {action.taskCreated && (
                                  <p>✓ Task: {action.taskSubject}</p>
                                )}
                                {action.noteCreated && <p>✓ Note created</p>}
                                {action.stageUpdated && (
                                  <p>
                                    ✓ Stage: {action.previousStage} → {action.newStage}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* Slack Messages */}
                  <AccordionItem value="slack-messages">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-green-600" />
                        <span className="font-medium">Slack Messages</span>
                        <Badge variant="secondary">
                          {linkedActions.slackMessages.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.slackMessages.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No messages sent</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.slackMessages.map((message) => (
                            <div
                              key={message.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {labelize(message.messageType)}
                                </Badge>
                                {message.title && (
                                  <p className="text-sm font-medium text-gray-900">
                                    {message.title}
                                  </p>
                                )}
                              </div>
                              <p className="text-xs text-gray-600">{message.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* Email Insights */}
                  <AccordionItem value="email-insights">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium">Email Insights</span>
                        <Badge variant="secondary">
                          {linkedActions.emailInsights.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.emailInsights.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No insights generated</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.emailInsights.map((insight) => (
                            <div
                              key={insight.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <p className="text-sm font-medium text-gray-900 mb-1">
                                {insight.title}
                              </p>
                              <p className="text-xs text-gray-600 mb-2">
                                {insight.description}
                              </p>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    insight.severity === "critical"
                                      ? "destructive"
                                      : insight.severity === "warning"
                                      ? "default"
                                      : "secondary"
                                  }
                                  className="text-xs"
                                >
                                  {insight.severity}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {labelize(insight.insightType)}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* Call Insights */}
                  <AccordionItem value="call-insights">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-indigo-600" />
                        <span className="font-medium">Call Insights</span>
                        <Badge variant="secondary">
                          {linkedActions.callInsights.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.callInsights.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No insights generated</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.callInsights.map((insight) => (
                            <div
                              key={insight.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <p className="text-sm font-medium text-gray-900 mb-1">
                                {insight.title}
                              </p>
                              <p className="text-xs text-gray-600 mb-2">
                                {insight.description}
                              </p>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    insight.priority === "high"
                                      ? "destructive"
                                      : insight.priority === "medium"
                                      ? "default"
                                      : "secondary"
                                  }
                                  className="text-xs"
                                >
                                  {insight.priority}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {labelize(insight.insightType)}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* Meeting Feedbacks */}
                  <AccordionItem value="meeting-feedbacks">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-red-600" />
                        <span className="font-medium">Meeting Feedbacks</span>
                        <Badge variant="secondary">
                          {linkedActions.meetingFeedbacks.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {linkedActions.meetingFeedbacks.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">No feedbacks created</p>
                      ) : (
                        <div className="space-y-2">
                          {linkedActions.meetingFeedbacks.map((feedback) => (
                            <div
                              key={feedback.id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                {feedback.prospectQualification && (
                                  <Badge
                                    variant={
                                      feedback.prospectQualification === "qualified"
                                        ? "default"
                                        : "secondary"
                                    }
                                    className="text-xs"
                                  >
                                    {labelize(feedback.prospectQualification)}
                                  </Badge>
                                )}
                                {feedback.sentiment && (
                                  <Badge variant="outline" className="text-xs">
                                    {labelize(feedback.sentiment)}
                                  </Badge>
                                )}
                              </div>
                              {feedback.aiInsights && (
                                <p className="text-xs text-gray-600">
                                  {feedback.aiInsights}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showRerunDialog} onOpenChange={setShowRerunDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Re-run Agent</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to re-run this agent? This will create a new agent run
              with the same configuration.
              <div className="mt-4 p-3 bg-gray-50 rounded-lg space-y-1 text-sm">
                <p>
                  <strong>Agent Type:</strong> {AGENT_TYPE_LABELS[run.agentType]}
                </p>
                <p>
                  <strong>Scope:</strong> {SCOPE_LABELS[run.scope]}
                </p>
                {run.scopeUserName && (
                  <p>
                    <strong>User:</strong> {run.scopeUserName}
                  </p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRerun} disabled={rerunMutation.isPending}>
              {rerunMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Triggering...
                </>
              ) : (
                "Re-run Agent"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

