"use client";

import {
  RiCloseLine,
  RiPhoneLine,
  RiTimeLine,
  RiUserLine,
  RiPlayLine,
  RiDownloadLine,
  RiMagicLine,
  RiExternalLinkLine,
} from "@remixicon/react";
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

import { api } from "~/trpc/react";
import type { RouterOutputs } from "~/trpc/react";
import { AccountTouchpointsSection } from "../shared/account-touchpoints-section";
import { formatTimestamp } from "~/lib/transcript-processor";
import type { SalesloftActionItem, SalesloftPainPoint, SalesloftSpeaker } from "~/lib/transcript-processor";
import { safeJsonParse, labelize } from "~/lib/utils";

type CallDetail = RouterOutputs["calls"]["getCallById"];

interface CallDetailDrawerProps {
  callId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function getSentimentBadgeVariant(
  sentiment?: CallDetail["sentiment"],
): "default" | "success" | "warning" | "error" {
  switch (sentiment) {
    case "positive":
      return "success";
    case "neutral":
      return "warning";
    case "negative":
      return "error";
    default:
      return "default";
  }
}

function getOutcomeBadgeVariant(
  outcome?: CallDetail["callOutcome"],
): "default" | "success" | "warning" | "error" {
  switch (outcome) {
    case "meeting-scheduled":
    case "qualified":
      return "success";
    case "follow-up-needed":
    case "objection":
      return "warning";
    case "not-interested":
      return "error";
    default:
      return "default";
  }
}

function getDispositionBadgeVariant(
  disposition?: CallDetail["disposition"],
): "default" | "success" | "warning" | "error" {
  switch (disposition) {
    case "connected":
      return "success";
    case "voicemail":
      return "warning";
    case "no-answer":
      return "error";
    case "busy":
      return "warning";
    case "wrong-number":
      return "error";
    default:
      return "default";
  }
}

export function CallDetailDrawer({
  callId,
  open,
  onOpenChange,
}: CallDetailDrawerProps) {
  // Fetch call details
  const { data: call, isLoading } = api.calls.getCallById.useQuery(
    { id: callId ?? "" },
    { enabled: !!callId && open },
  );

  // Preload touchpoints data when call loads (before tab is clicked)
  const { data: touchpointsData } = api.accounts.getTouchpoints.useQuery(
    { accountId: call?.accountId ?? "", type: "all", limit: 10 },
    { enabled: !!call?.accountId && open },
  );

  // Fetch transcript data on-demand when transcript tab is active
  const { data: transcriptData, isLoading: isLoadingTranscript } =
    api.calls.getTranscriptData.useQuery(
      { callId: callId ?? "" },
      { enabled: !!callId && open && !!call?.transcriptUrl },
    );

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <RiPhoneLine className="mx-auto mb-3 h-12 w-12 animate-pulse text-gray-400" />
              <p className="text-sm text-gray-500">Loading call details...</p>
            </div>
          </div>
        ) : !call ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <RiPhoneLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              <p className="text-sm text-gray-500">Call not found</p>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            {/* Header */}
            <DrawerHeader className="border-b border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <DrawerTitle className="mb-2 text-xl font-semibold text-gray-900">
                    Call with {call.contactName ?? "Unknown Contact"}
                  </DrawerTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <RiUserLine className="h-4 w-4" />
                      <span>{call.bdr?.name ?? "Unknown BDR"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiTimeLine className="h-4 w-4" />
                      <span>{formatDateTime(call.startTime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiPhoneLine className="h-4 w-4" />
                      <span>{formatDuration(call.duration)}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge
                      variant={getDispositionBadgeVariant(call.disposition)}
                      className="capitalize"
                    >
                      {labelize(call.disposition ?? "unknown")}
                    </Badge>
                    <Badge
                      variant={getOutcomeBadgeVariant(call.callOutcome)}
                      className="capitalize"
                    >
                      {labelize(call.callOutcome ?? "unknown")}
                    </Badge>
                    <Badge
                      variant={getSentimentBadgeVariant(call.sentiment)}
                      className="capitalize"
                    >
                      {labelize(call.sentiment ?? "unknown")}
                    </Badge>
                    {call.callPurpose && (
                      <Badge variant="outline" className="capitalize">
                        {labelize(call.callPurpose)}
                      </Badge>
                    )}
                  </div>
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
                <TabsList className="mx-6 mt-4 grid w-auto grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="coach">Coach</TabsTrigger>
                  <TabsTrigger value="touchpoints">
                    Related Touchpoints
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="details"
                  className="mt-0 flex-1 overflow-y-auto p-6"
                >
                  <div className="space-y-6">
                    {/* Call Overview */}
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                        <RiPhoneLine className="h-5 w-5" />
                        Call Overview
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Contact
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            {call.contactName ?? "Unknown"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {call.contactEmail ?? "No email"}
                          </p>
                        </div>
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Company
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            {call.account?.name ?? "Unknown Company"}
                          </p>
                        </div>
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Duration
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            {formatDuration(call.duration)}
                          </p>
                        </div>
                        <div>
                          <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Disposition
                          </p>
                          <p className="text-sm font-medium text-gray-900 capitalize">
                            {call.disposition ?? "Unknown"}
                          </p>
                        </div>
                        {call.talkTime && call.listenTime && (
                          <>
                            <div>
                              <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                                Talk Time
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {formatDuration(call.talkTime)}
                              </p>
                            </div>
                            <div>
                              <p className="mb-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
                                Listen Time
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {formatDuration(call.listenTime)}
                              </p>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Salesloft Conversation Link */}
                      {call.salesloftConversationUrl && (
                        <div className="mt-4">
                          <a
                            href={call.salesloftConversationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
                          >
                            <RiExternalLinkLine className="h-4 w-4" />
                            View in Salesloft Conversation Intelligence
                          </a>
                        </div>
                      )}

                      {/* Key Topics */}
                      {call.keyTopics && call.keyTopics.length > 0 && (
                        <div className="mt-4">
                          <p className="mb-2 text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Key Topics Discussed
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {call.keyTopics.map((topic, index) => (
                              <Badge
                                key={index}
                                variant="outline"
                                className="text-xs"
                              >
                                {topic}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Call Summary */}
                    {(call.aiSummary ?? call.salesloftAiSummary) && (
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                          <RiMagicLine className="h-5 w-5" />
                          AI Summary
                        </h3>
                        <div className="prose prose-sm max-w-none text-gray-700">
                          {call.salesloftAiSummary && (
                            <div className="mb-4">
                              <p className="whitespace-pre-wrap text-gray-700">
                                {call.salesloftAiSummary}
                              </p>
                            </div>
                          )}
                          {call.aiSummary && (
                            <div>
                              {call.salesloftAiSummary && (
                                <p className="mt-4 mb-2 text-xs font-medium tracking-wider text-gray-500 uppercase">
                                  Additional Insights
                                </p>
                              )}
                              <p className="whitespace-pre-wrap text-gray-700">
                                {call.aiSummary}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Pain Points */}
                    {call.painPoints &&
                      (() => {
                        try {
                          const painPoints = safeJsonParse<Array<SalesloftPainPoint>>(
                            call.painPoints, []
                          );
                          if (painPoints.length > 0) {
                            return (
                              <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                                  <RiMagicLine className="h-5 w-5" />
                                  Pain Points Identified
                                </h3>
                                <div className="space-y-4">
                                  {painPoints.map((painPoint, index) => (
                                    <div
                                      key={index}
                                      className="border-l-4 border-red-500 pl-4"
                                    >
                                      <div className="mb-2 flex items-center gap-2">
                                        <Badge
                                          variant="error"
                                          className="text-xs"
                                        >
                                          {painPoint.mentions_count}{" "}
                                          {painPoint.mentions_count === 1
                                            ? "mention"
                                            : "mentions"}
                                        </Badge>
                                      </div>
                                      <p className="text-sm text-gray-700">
                                        {painPoint.summary}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                        } catch (e) {
                          console.error("Error parsing pain points:", e);
                        }
                        return null;
                      })()}

                    {/* Action Items */}
                    {call.actionItems &&
                      (() => {
                        try {
                          const actionItems = safeJsonParse<
                            Array<SalesloftActionItem>
                          >(call.actionItems, []);
                          if (actionItems.length > 0) {
                            return (
                              <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                                  <RiMagicLine className="h-5 w-5" />
                                  Action Items
                                </h3>
                                <ul className="space-y-3">
                                  {actionItems.map((item, index) => (
                                    <li key={item.id} className="flex gap-3">
                                      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                                        {index + 1}
                                      </span>
                                      <p className="pt-0.5 text-sm text-gray-700">
                                        {item.edited_text || item.original_text}
                                      </p>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          }
                        } catch (e) {
                          console.error("Error parsing action items:", e);
                        }
                        return null;
                      })()}

                    {/* Speakers */}
                    {call.speakers &&
                      (() => {
                        try {
                          const speakers = safeJsonParse<Array<SalesloftSpeaker>>(call.speakers, []);
                          if (speakers.length > 0) {
                            return (
                              <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                                  <RiUserLine className="h-5 w-5" />
                                  Speakers
                                </h3>
                                <div className="space-y-3">
                                  {speakers.map((speaker) => (
                                    <div
                                      key={speaker.id}
                                      className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                                    >
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <p className="text-sm font-semibold text-gray-900">
                                            {speaker.full_name}
                                          </p>
                                          {speaker.is_internal && (
                                            <Badge
                                              variant="outline"
                                              className="text-xs"
                                            >
                                              Internal
                                            </Badge>
                                          )}
                                        </div>
                                        {speaker.email && (
                                          <p className="text-xs text-gray-500">
                                            {speaker.email}
                                          </p>
                                        )}
                                      </div>
                                      <div className="text-right">
                                        <p className="text-sm font-semibold text-gray-900">
                                          {speaker.percent_talk_time.toFixed(1)}
                                          %
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {formatDuration(
                                            Math.round(
                                              speaker.talk_time / 1000,
                                            ),
                                          )}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                        } catch (e) {
                          console.error("Error parsing speakers:", e);
                        }
                        return null;
                      })()}

                    {/* Call Transcript */}
                    {call.transcriptUrl && (
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                            <RiPlayLine className="h-5 w-5" />
                            Call Transcript
                          </h3>
                          {call.recordingUrl && (
                            <Button variant="outline" size="sm" asChild>
                              <a
                                href={call.recordingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <RiDownloadLine className="mr-2 h-4 w-4" />
                                Download Recording
                              </a>
                            </Button>
                          )}
                        </div>
                        {isLoadingTranscript ? (
                          <div className="flex items-center justify-center p-8">
                            <p className="text-sm text-gray-500">
                              Loading transcript...
                            </p>
                          </div>
                        ) : transcriptData && transcriptData.length > 0 ? (
                          <div className="max-h-96 overflow-y-auto rounded border border-gray-200 bg-gray-50 p-4">
                            <div className="space-y-3">
                              {transcriptData.map((entry, index) => (
                                <div key={index} className="text-sm">
                                  <div className="mb-1 flex items-center gap-2">
                                    <span className="font-semibold text-gray-900">
                                      {entry.speaker}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {formatTimestamp(entry.timestamp)}
                                    </span>
                                  </div>
                                  <p className="text-gray-700">{entry.text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center p-8">
                            <p className="text-sm text-gray-500">
                              Transcript not available or URL expired
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Call Notes */}
                    {call.description && (
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">
                          Call Notes
                        </h3>
                        <div className="prose prose-sm max-w-none text-gray-700">
                          <p className="whitespace-pre-wrap">
                            {call.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent
                  value="coach"
                  className="mt-0 flex-1 overflow-y-auto p-6"
                >
                  <div className="space-y-6">
                    {/* Call Recording */}
                    {call.recordingUrl && (
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                          <RiPlayLine className="h-5 w-5" />
                          Call Recording
                        </h3>
                        <div className="overflow-hidden rounded-lg">
                          <audio
                            controls
                            className="w-full"
                            src={call.recordingUrl}
                          >
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      </div>
                    )}

                    {/* Call Transcript */}
                    {call.transcriptUrl && (
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                          <RiPlayLine className="h-5 w-5" />
                          Call Transcript
                        </h3>
                        {isLoadingTranscript ? (
                          <div className="flex items-center justify-center p-8">
                            <p className="text-sm text-gray-500">
                              Loading transcript...
                            </p>
                          </div>
                        ) : transcriptData && transcriptData.length > 0 ? (
                          <div className="max-h-96 overflow-y-auto rounded border border-gray-200 bg-gray-50 p-4">
                            <div className="space-y-3">
                              {transcriptData.map((entry, index) => (
                                <div key={index} className="text-sm">
                                  <div className="mb-1 flex items-center gap-2">
                                    <span className="font-semibold text-gray-900">
                                      {entry.speaker}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {formatTimestamp(entry.timestamp)}
                                    </span>
                                  </div>
                                  <p className="text-gray-700">{entry.text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center p-8">
                            <p className="text-sm text-gray-500">
                              Transcript not available or URL expired
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI Actions/Suggestions */}
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                        <RiMagicLine className="h-5 w-5" />
                        AI Actions & Suggestions
                      </h3>
                      <div className="space-y-3">
                        {/* Next Steps based on outcome */}
                        {call.callOutcome === "meeting-scheduled" && (
                          <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                            <h4 className="mb-2 font-medium text-green-900">
                              ✅ Meeting Scheduled
                            </h4>
                            <ul className="space-y-1 text-sm text-green-800">
                              <li>
                                • Send calendar invite with meeting details
                              </li>
                              <li>
                                • Prepare demo materials based on discussion
                              </li>
                              <li>
                                • Follow up with agenda 24 hours before meeting
                              </li>
                            </ul>
                          </div>
                        )}

                        {call.callOutcome === "follow-up-needed" && (
                          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                            <h4 className="mb-2 font-medium text-yellow-900">
                              ⏰ Follow-up Required
                            </h4>
                            <ul className="space-y-1 text-sm text-yellow-800">
                              <li>
                                • Schedule follow-up call within 3-5 business
                                days
                              </li>
                              <li>
                                • Send relevant resources mentioned during call
                              </li>
                              <li>• Add to CRM with next steps and timeline</li>
                            </ul>
                          </div>
                        )}

                        {call.callOutcome === "qualified" && (
                          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                            <h4 className="mb-2 font-medium text-blue-900">
                              🎯 Qualified Lead
                            </h4>
                            <ul className="space-y-1 text-sm text-blue-800">
                              <li>• Move to next stage in sales process</li>
                              <li>• Schedule demo or technical discussion</li>
                              <li>• Involve sales engineer if needed</li>
                            </ul>
                          </div>
                        )}

                        {call.callOutcome === "not-interested" && (
                          <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                            <h4 className="mb-2 font-medium text-red-900">
                              ❌ Not Interested
                            </h4>
                            <ul className="space-y-1 text-sm text-red-800">
                              <li>
                                • Add to nurture campaign for future follow-up
                              </li>
                              <li>• Update CRM with reason for rejection</li>
                              <li>• Consider re-engaging in 6-12 months</li>
                            </ul>
                          </div>
                        )}

                        {/* Sentiment-based suggestions */}
                        {call.sentiment === "negative" && (
                          <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                            <h4 className="mb-2 font-medium text-orange-900">
                              ⚠️ Negative Sentiment Detected
                            </h4>
                            <ul className="space-y-1 text-sm text-orange-800">
                              <li>• Review objection handling techniques</li>
                              <li>
                                • Consider different approach for future calls
                              </li>
                              <li>• Escalate to manager for coaching</li>
                            </ul>
                          </div>
                        )}

                        {/* Talk/Listen ratio insights */}
                        {call.talkTime &&
                          call.listenTime &&
                          (() => {
                            const talkRatio =
                              call.talkTime / (call.talkTime + call.listenTime);
                            if (talkRatio > 0.7) {
                              return (
                                <div className="rounded-lg border border-purple-200 bg-purple-50 p-3">
                                  <h4 className="mb-2 font-medium text-purple-900">
                                    💬 High Talk Ratio
                                  </h4>
                                  <ul className="space-y-1 text-sm text-purple-800">
                                    <li>
                                      • Focus on asking more discovery questions
                                    </li>
                                    <li>
                                      • Practice active listening techniques
                                    </li>
                                    <li>
                                      • Let the prospect speak more in future
                                      calls
                                    </li>
                                  </ul>
                                </div>
                              );
                            }
                            return null;
                          })()}
                      </div>
                    </div>

                    {!call.recordingUrl && !call.transcriptUrl && (
                      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                        <RiPlayLine className="mb-3 h-12 w-12 text-gray-400" />
                        <p className="text-sm text-gray-500">
                          No recording or transcript available for this call
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent
                  value="touchpoints"
                  className="mt-0 flex-1 overflow-y-auto p-6"
                >
                  {call.accountId ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-4 text-lg font-semibold text-gray-900">
                        Related Touchpoints
                      </h3>
                      <AccountTouchpointsSection
                        accountId={call.accountId}
                        accountName={call.account?.name ?? "Unknown Company"}
                        currentTouchpointId={call.id}
                        preloadedData={touchpointsData}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                      <p className="text-sm text-gray-500">
                        No account associated with this call
                      </p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
