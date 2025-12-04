"use client";

import {
  RiBellLine,
  RiCheckLine,
  RiCloseFill,
  RiCloseLine,
  RiInformationLine,
  RiMagicLine,
  RiQuestionLine,
} from "@remixicon/react";
import {
  CheckCircle2,
  CircleDot,
  Clock,
  FileText,
  Play,
  Video,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { labelize, safeJsonParse } from "~/lib/utils";
import {
  formatDuration,
  formatTimestamp,
  getPriorityVariant,
  getRecordingStatusColor,
  getRecordingStatusLabel,
  getSentimentVariant,
  parseActionItems,
  parseTranscript,
} from "~/lib/utils/meeting-utils";
import { api } from "~/trpc/react";
import { AccountTouchpointsSection } from "../shared/account-touchpoints-section";

interface Attendee {
  email: string;
  name: string;
  responseStatus: string;
}

interface ProbabilityDrivers {
  scoring_breakdown: {
    historical_score: number;
    engagement_factor: number;
    days_factor: number;
    invite_response_score: number;
    time_score: number;
    total: number;
  };
  touchpoint_summary: {
    emails_sent: number;
    emails_received: number;
    calls_completed: number;
    previous_meetings: number;
    total_touchpoints: number;
    last_contact_at: string | null;
  };
  last_contact_at: string | null;
  engagement_trend: "increasing" | "stable" | "decreasing" | "unknown";
  risk_factors: string[];
}

interface Meeting {
  id?: string; // Meeting ID for linking
  rep: {
    name: string;
    avatar: string;
  };
  account: string | undefined;
  accountId?: string | null; // For touchpoints section
  time: string;
  status: "accepted" | "pending" | "declined" | "in-progress";
  meetingType: string;
  showProbability: string;
  participants: string;
  attendees: Attendee[];
  location: string;
  aiRecommendations: string[];
  booked: Date | null;
  alerts: Array<{
    type: string;
    severity: "info" | "warning" | "critical";
    message: string;
    createdAt: Date;
  }>;
  probability: number | null;
  probabilityDrivers?: string | null; // JSON string from database
  // Recording fields
  hasRecording?: boolean;
  recordingStatus?: string;
  recordingUrl?: string | null;
  recordingDuration?: number | null;
  transcriptData?: string | null;
  // AI insights fields
  aiSummary?: string | null;
  aiActionItems?: string | null;
  sentiment?: string | null;
}

interface MeetingDetailDrawerProps {
  meeting: Meeting | null;
  isUrl: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  declined: { label: "Declined", variant: "error" as const },
  "in-progress": { label: "In Progress", variant: "in-progress" as const },
};

function getProbabilityExplanation(meeting: Meeting): string {
  const probability = meeting.probability ?? 0;
  const drivers = safeJsonParse<ProbabilityDrivers | null>(
    meeting.probabilityDrivers,
    null
  );

  // If we have drivers data, use it for detailed explanation
  if (drivers) {
    const factors: string[] = [];

    // Scoring breakdown factors
    const breakdown = drivers.scoring_breakdown;
    if (breakdown.historical_score > 0) {
      factors.push(
        `✓ Historical show-up rate: ${((breakdown.historical_score / 40) * 100).toFixed(0)}%`,
      );
    }
    if (breakdown.engagement_factor > 0) {
      factors.push(
        `✓ Engagement level: ${((breakdown.engagement_factor / 25) * 100).toFixed(0)}%`,
      );
    }
    if (breakdown.days_factor > 0) {
      const daysScore = (breakdown.days_factor / 15) * 100;
      if (daysScore >= 80) {
        factors.push("✓ Meeting is soon (higher reliability)");
      } else if (daysScore >= 60) {
        factors.push("• Meeting is within 2 weeks");
      } else {
        factors.push("⚠ Meeting is more than 2 weeks away");
      }
    }
    if (breakdown.invite_response_score >= 10) {
      factors.push("✓ Meeting invite accepted");
    } else if (breakdown.invite_response_score >= 7) {
      factors.push("⚠ Meeting invite tentative");
    } else if (breakdown.invite_response_score === 0) {
      factors.push("✗ Meeting invite declined");
    } else {
      factors.push("⚠ No response to meeting invite");
    }
    if (breakdown.time_score >= 10) {
      factors.push("✓ Optimal meeting time");
    } else if (breakdown.time_score >= 7.5) {
      factors.push("• Good meeting time");
    } else if (breakdown.time_score >= 5) {
      factors.push("⚠ Acceptable meeting time");
    } else {
      factors.push("⚠ Suboptimal meeting time");
    }

    // Touchpoint summary
    const touchpoints = drivers.touchpoint_summary;
    if (touchpoints.total_touchpoints > 0) {
      const touchpointParts: string[] = [];
      const lastContact = drivers.last_contact_at
        ? formatDistanceToNow(new Date(drivers.last_contact_at), {
            addSuffix: true,
          })
        : null;

      if (lastContact) {
        touchpointParts.push(`Last contact ${lastContact}`);
      }

      const totalEmails = touchpoints.emails_sent + touchpoints.emails_received;
      if (totalEmails > 0) {
        touchpointParts.push(
          `${totalEmails} email${totalEmails > 1 ? "s" : ""}`,
        );
      }
      if (touchpoints.calls_completed > 0) {
        touchpointParts.push(
          `${touchpoints.calls_completed} call${touchpoints.calls_completed > 1 ? "s" : ""}`,
        );
      }
      if (touchpoints.previous_meetings > 0) {
        touchpointParts.push(
          `${touchpoints.previous_meetings} meeting${touchpoints.previous_meetings > 1 ? "s" : ""}`,
        );
      }

      if (touchpointParts.length > 0) {
        factors.push(`• ${touchpointParts.join(", ")}`);
      }
    } else {
      factors.push("⚠ No recent touchpoints");
    }

    // Engagement trend
    if (drivers.engagement_trend === "increasing") {
      factors.push("✓ Engagement trending up");
    } else if (drivers.engagement_trend === "decreasing") {
      factors.push("⚠ Engagement trending down");
    }

    // Risk factors
    if (drivers.risk_factors.length > 0) {
      drivers.risk_factors.forEach((risk) => {
        factors.push(`⚠ ${risk}`);
      });
    }

    return factors.length > 0
      ? factors.join("\n")
      : "Based on historical attendance patterns and meeting characteristics.";
  }

  // Fallback to basic explanation if no drivers data
  const factors: string[] = [];
  const status = meeting.status;

  // Status factor
  if (status === "accepted") {
    factors.push("✓ Meeting confirmed by attendee");
  } else if (status === "pending") {
    factors.push("⚠ Awaiting attendee confirmation");
  } else if (status === "declined") {
    factors.push("✗ Meeting declined");
  }

  // Alert factors
  if (meeting.alerts.length > 0) {
    const criticalAlerts = meeting.alerts.filter(
      (a) => a.severity === "critical",
    ).length;
    const warningAlerts = meeting.alerts.filter(
      (a) => a.severity === "warning",
    ).length;

    if (criticalAlerts > 0) {
      factors.push(
        `⚠ ${criticalAlerts} critical alert${criticalAlerts > 1 ? "s" : ""} detected`,
      );
    }
    if (warningAlerts > 0) {
      factors.push(
        `⚠ ${warningAlerts} warning${warningAlerts > 1 ? "s" : ""} present`,
      );
    }
  }

  // Probability range explanation
  if (probability >= 80) {
    factors.push("✓ High historical show rate");
  } else if (probability >= 60) {
    factors.push("• Moderate historical show rate");
  } else if (probability >= 40) {
    factors.push("⚠ Below average show rate");
  } else if (probability > 0) {
    factors.push("⚠ Low historical show rate");
  }

  // Booking timing (if available)
  if (meeting.booked) {
    const daysSinceBooked = Math.floor(
      (new Date().getTime() - meeting.booked.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (daysSinceBooked < 2) {
      factors.push("✓ Recently booked (higher likelihood)");
    } else if (daysSinceBooked > 14) {
      factors.push("⚠ Booked over 2 weeks ago");
    }
  }

  return factors.length > 0
    ? factors.join("\n")
    : "Based on historical attendance patterns and meeting characteristics.";
}

export function MeetingDetailDrawer({
  meeting,
  isUrl,
  open,
  onOpenChange,
}: MeetingDetailDrawerProps) {
  if (!meeting) return null;

  const probabilityExplanation = getProbabilityExplanation(meeting);

  // Preload touchpoints data when drawer opens (before tab is clicked)
  const { data: touchpointsData } = api.accounts.getTouchpoints.useQuery(
    { accountId: meeting.accountId ?? "", type: "all", limit: 10 },
    { enabled: !!meeting.accountId && open },
  );

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
        <div className="flex h-full flex-col">
          {/* Header */}
          <DrawerHeader className="border-b border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <DrawerTitle className="text-xl font-semibold text-gray-900">
                  {meeting.rep.name} • {meeting.account}
                </DrawerTitle>
                <p className="mt-1 text-sm text-gray-500">
                  {meeting.time} • {meeting.meetingType}
                </p>
              </div>
              <DrawerClose asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <RiCloseLine className="h-5 w-5 text-gray-400" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="details" className="flex h-full flex-col">
              <TabsList className="mx-6 mt-4 grid w-auto grid-cols-2">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="touchpoints">
                  Related Touchpoints
                </TabsTrigger>
              </TabsList>

              <TabsContent
                value="details"
                className="mt-0 flex-1 overflow-y-auto p-6"
              >
                <div className="space-y-6">
                  {/* Meeting Details */}
                  <div>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">
                      Meeting Details
                    </h3>
                    <div className="space-y-4 rounded-lg bg-white p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Status
                          </p>
                          <Badge variant={statusConfig[meeting.status].variant}>
                            {statusConfig[meeting.status].label}
                          </Badge>
                        </div>
                        <div>
                          <div className="mb-1 flex items-center gap-1">
                            <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                              Show Probability
                            </p>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button className="inline-flex items-center">
                                    <RiInformationLine className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="max-w-xs text-xs whitespace-pre-line"
                                >
                                  <p className="mb-1 font-semibold">
                                    Probability Factors:
                                  </p>
                                  <p>{probabilityExplanation}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <p className="text-lg font-semibold text-gray-900">
                            {meeting.showProbability}
                          </p>
                        </div>
                      </div>
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Participants
                          </p>
                          <p className="text-xs text-gray-600">
                            {
                              meeting.attendees.filter(
                                (a) => a.responseStatus === "accepted",
                              ).length
                            }
                            /{meeting.attendees.length} accepted
                          </p>
                        </div>
                        <div className="space-y-2">
                          {meeting.attendees.map((attendee, idx) => {
                            const responseStatus =
                              attendee.responseStatus.toLowerCase();
                            let badgeVariant:
                              | "success"
                              | "error"
                              | "warning"
                              | "default" = "default";
                            let statusIcon = (
                              <RiQuestionLine className="h-3 w-3" />
                            );
                            let statusLabel = "No response";

                            if (responseStatus === "accepted") {
                              badgeVariant = "success";
                              statusIcon = <RiCheckLine className="h-3 w-3" />;
                              statusLabel = "Accepted";
                            } else if (responseStatus === "declined") {
                              badgeVariant = "error";
                              statusIcon = <RiCloseFill className="h-3 w-3" />;
                              statusLabel = "Declined";
                            } else if (responseStatus === "tentative") {
                              badgeVariant = "warning";
                              statusIcon = (
                                <RiQuestionLine className="h-3 w-3" />
                              );
                              statusLabel = "Tentative";
                            }

                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400"></span>
                                  <span className="text-sm text-gray-900">
                                    {attendee.name || attendee.email}
                                  </span>
                                </div>
                                <Badge
                                  variant={badgeVariant}
                                  className="flex items-center gap-1"
                                >
                                  {statusIcon}
                                  {statusLabel}
                                </Badge>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                          Location
                        </p>
                        {isUrl ? (
                          <Link
                            href={meeting.location}
                            className="text-sm break-all text-blue-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {meeting.location}
                          </Link>
                        ) : (
                          <p className="text-sm text-gray-900">
                            {meeting.location}
                          </p>
                        )}
                      </div>
                      {meeting.booked && (
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Booked
                          </p>
                          <p className="text-sm text-gray-900">
                            {formatDistanceToNow(meeting.booked, {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Alerts */}
                  {meeting.alerts.length > 0 && (
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <RiBellLine className="h-5 w-5 text-red-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          Alerts
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {meeting.alerts.map((alert, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start gap-3 rounded-lg border p-4 ${
                              alert.severity === "critical"
                                ? "border-red-200 bg-red-50"
                                : alert.severity === "warning"
                                  ? "border-yellow-200 bg-yellow-50"
                                  : "border-blue-200 bg-blue-50"
                            }`}
                          >
                            <div
                              className={`mt-2 h-2 w-2 flex-shrink-0 rounded-full ${
                                alert.severity === "critical"
                                  ? "bg-red-500"
                                  : alert.severity === "warning"
                                    ? "bg-yellow-500"
                                    : "bg-blue-500"
                              }`}
                            ></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {labelize(alert.type)}
                              </p>
                              <p className="mt-1 text-sm text-gray-700">
                                {alert.message}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {new Date(alert.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recording Section */}
                  {meeting.recordingStatus &&
                    meeting.recordingStatus !== "idle" && (
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <Video className="h-5 w-5 text-blue-600" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            Recording
                          </h3>
                        </div>
                        <div className="rounded-lg bg-white p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={getRecordingStatusColor(
                                    meeting.recordingStatus,
                                  )}
                                >
                                  {meeting.recordingStatus === "recording" && (
                                    <CircleDot className="mr-1 h-3 w-3 animate-pulse" />
                                  )}
                                  {meeting.recordingStatus === "scheduled" && (
                                    <Clock className="mr-1 h-3 w-3" />
                                  )}
                                  {getRecordingStatusLabel(
                                    meeting.recordingStatus,
                                  )}
                                </Badge>
                              </div>
                              {meeting.recordingDuration && (
                                <p className="text-sm text-gray-600">
                                  Duration:{" "}
                                  {formatDuration(meeting.recordingDuration)}
                                </p>
                              )}
                            </div>
                            {meeting.hasRecording && meeting.recordingUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a
                                  href={meeting.recordingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Play className="mr-2 h-4 w-4" />
                                  Watch Recording
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  {/* AI Summary */}
                  {meeting.aiSummary && (
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <RiMagicLine className="h-5 w-5 text-indigo-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          AI Summary
                        </h3>
                      </div>
                      <div className="rounded-lg bg-white p-4">
                        <p className="text-sm leading-relaxed text-gray-700">
                          {meeting.aiSummary}
                        </p>
                        {meeting.sentiment && (
                          <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-500">
                              Sentiment:
                            </span>
                            <Badge
                              variant={getSentimentVariant(meeting.sentiment)}
                            >
                              {meeting.sentiment.charAt(0).toUpperCase() +
                                meeting.sentiment.slice(1)}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AI Action Items */}
                  {meeting.aiActionItems &&
                    (() => {
                      const actionItems = parseActionItems(
                        meeting.aiActionItems,
                      );
                      return actionItems.length > 0 ? (
                        <div>
                          <div className="mb-4 flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <h3 className="text-lg font-semibold text-gray-900">
                              Action Items
                            </h3>
                          </div>
                          <div className="space-y-2">
                            {actionItems.map((item, index) => (
                              <div
                                key={index}
                                className="flex items-start gap-3 rounded-lg bg-white p-4"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">
                                    {item.task}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                    <span>Owner: {item.owner}</span>
                                    <span>•</span>
                                    <Badge
                                      variant={getPriorityVariant(
                                        item.priority,
                                      )}
                                      className="h-5"
                                    >
                                      {item.priority}
                                    </Badge>
                                    {item.due_date && (
                                      <>
                                        <span>•</span>
                                        <span>Due: {item.due_date}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })()}

                  {/* Transcript Viewer */}
                  {meeting.transcriptData &&
                    (() => {
                      const transcript = parseTranscript(
                        meeting.transcriptData,
                      );
                      return transcript?.utterances &&
                        transcript.utterances.length > 0 ? (
                        <div>
                          <Accordion type="single" collapsible>
                            <AccordionItem value="transcript">
                              <AccordionTrigger>
                                <div className="flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  <span>View Transcript</span>
                                  <Badge variant="secondary" className="ml-2">
                                    {transcript.utterances.length} utterances
                                  </Badge>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="max-h-96 space-y-3 overflow-y-auto rounded-lg bg-white p-4">
                                  {transcript.utterances.map(
                                    (utterance, index) => (
                                      <div
                                        key={index}
                                        className="flex gap-3 text-sm"
                                      >
                                        <span className="flex-shrink-0 font-mono text-xs text-gray-400">
                                          {formatTimestamp(utterance.start)}
                                        </span>
                                        <span className="flex-shrink-0 font-medium text-gray-700">
                                          {utterance.speaker}:
                                        </span>
                                        <span className="text-gray-600">
                                          {utterance.text}
                                        </span>
                                      </div>
                                    ),
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </div>
                      ) : null;
                    })()}
                </div>
              </TabsContent>

              <TabsContent
                value="touchpoints"
                className="mt-0 flex-1 overflow-y-auto p-6"
              >
                {meeting.accountId ? (
                  <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">
                      Related Touchpoints
                    </h3>
                    <AccountTouchpointsSection
                      accountId={meeting.accountId}
                      accountName={meeting.account ?? "Unknown Company"}
                      currentTouchpointId={meeting.id}
                      preloadedData={touchpointsData}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                    <p className="text-sm text-gray-500">
                      No account associated with this meeting
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
