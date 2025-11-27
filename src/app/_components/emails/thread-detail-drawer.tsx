"use client";

import { useState } from "react";
import { RiCloseLine, RiMailLine, RiTimeLine, RiUserLine } from "@remixicon/react";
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
import { labelize } from "~/lib/utils";
import { api } from "~/trpc/react";
import { AccountTouchpointsSection } from "../shared/account-touchpoints-section";
import { formatDistanceToNow } from "date-fns";

interface ThreadDetailDrawerProps {
  conversationId: string | null;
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

function getIntentBadgeVariant(intent?: string): "default" | "success" | "warning" | "error" | "outline" {
  switch (intent) {
    case "interested":
      return "success";
    case "question":
      return "outline";
    case "reschedule":
      return "warning";
    case "not-interested":
      return "error";
    case "out-of-office":
      return "default";
    default:
      return "default";
  }
}

function getSentimentBadgeVariant(sentiment?: string): "default" | "success" | "warning" | "error" {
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

const MESSAGE_PREVIEW_LIMIT = 300;

export function ThreadDetailDrawer({
  conversationId,
  open,
  onOpenChange,
}: ThreadDetailDrawerProps) {
  const [expandedMessages, setExpandedMessages] = useState<Record<string, boolean>>({});

  // Fetch conversation details with messages
  const { data: conversation, isLoading } = api.emails.getConversationById.useQuery(
    { id: conversationId ?? "" },
    { enabled: !!conversationId && open },
  );

  // Preload touchpoints data when conversation loads (before tab is clicked)
  const { data: touchpointsData } = api.accounts.getTouchpoints.useQuery(
    { accountId: conversation?.accountId ?? "", type: "all", limit: 10 },
    { enabled: !!conversation?.accountId && open },
  );

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <RiMailLine className="mx-auto mb-3 h-12 w-12 animate-pulse text-gray-400" />
              <p className="text-sm text-gray-500">Loading thread...</p>
            </div>
          </div>
        ) : !conversation ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <RiMailLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              <p className="text-sm text-gray-500">Thread not found</p>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            {/* Header */}
            <DrawerHeader className="border-b border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <DrawerTitle className="text-xl font-semibold text-gray-900 mb-2">
                    {conversation.subject}
                  </DrawerTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <RiUserLine className="h-4 w-4" />
                      <span>{conversation.participants?.length ?? 0} participants</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiMailLine className="h-4 w-4" />
                      <span>{conversation.messageCount} messages</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiTimeLine className="h-4 w-4" />
                      <span>{formatDateTime(new Date(conversation.lastMessageAt))}</span>
                    </div>
                  </div>
                  {conversation.labels && conversation.labels.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {conversation.labels.map((label) => (
                        <Badge key={label} variant="outline" className="text-xs">
                          {labelize(label)}
                        </Badge>
                      ))}
                    </div>
                  )}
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
                  <TabsTrigger value="touchpoints">Related Touchpoints</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="flex-1 overflow-y-auto p-6 mt-0">
                  <div className="space-y-6">
                    {/* Thread Overview */}
                    <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Status
                      </p>
                      <Badge 
                        variant={conversation.status === "active" ? "success" : conversation.status === "snoozed" ? "warning" : "default"}
                        className="capitalize"
                      >
                        {conversation.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Last Activity
                      </p>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDistanceToNow(new Date(conversation.lastMessageAt))}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                      Participants
                    </p>
                    <p className="text-sm text-gray-900">
                      {conversation.participants?.map(p => p.email ?? p).join(", ") ?? "Unknown"}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <RiMailLine className="h-5 w-5" />
                    Messages
                  </h3>
                  {conversation.messages && conversation.messages.length > 0 ? (
                    <div className="space-y-4">
                      {conversation.messages.map((message) => {
                        const bodyText = message.body ?? "";
                        const previewSource = message.snippet ?? bodyText;
                        const truncatedPreview =
                          previewSource.length > MESSAGE_PREVIEW_LIMIT
                            ? `${previewSource.slice(0, MESSAGE_PREVIEW_LIMIT)}...`
                            : previewSource;
                        const isExpanded = expandedMessages[message.id] ?? false;
                        const displayedBody = isExpanded ? bodyText : truncatedPreview;
                        const shouldShowToggle =
                          bodyText.length > truncatedPreview.length || bodyText !== previewSource;

                        return (
                          <div
                            key={message.id}
                            className={`rounded-lg border p-4 transition-colors ${
                              message.direction === "sent"
                                ? "border-indigo-200 bg-indigo-50/30"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            {/* Message Header */}
                            <div className="mb-3 flex items-start justify-between">
                              <div className="flex-1">
                                <div className="mb-1 flex items-center gap-2">
                                  <span className="font-semibold text-gray-900">
                                    {message.from}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={`text-xs ${
                                      message.direction === "sent"
                                        ? "bg-indigo-100 text-indigo-700 border-indigo-200"
                                        : "bg-green-100 text-green-700 border-green-200"
                                    }`}
                                  >
                                    {message.direction}
                                  </Badge>
                                </div>
                                <div className="text-xs text-gray-500 space-y-1">
                                  <div>
                                    To: {Array.isArray(message.to) ? message.to.map(t => t.email ?? t).join(", ") : message.to}
                                  </div>
                                  {message.cc && (
                                    <div>
                                      Cc: {Array.isArray(message.cc) ? message.cc.map(c => c.email ?? c).join(", ") : message.cc}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-gray-500">
                                  {formatDateTime(new Date(message.receivedAt))}
                                </div>
                              </div>
                            </div>

                            {/* Message Body */}
                            <div className="mb-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                              {displayedBody}
                            </div>
                            {shouldShowToggle && (
                              <Button
                                variant="link"
                                size="sm"
                                className="px-0"
                                onClick={() =>
                                  setExpandedMessages((prev) => ({
                                    ...prev,
                                    [message.id]: !prev[message.id],
                                  }))
                                }
                              >
                                {isExpanded ? "Show less" : "Show full message"}
                              </Button>
                            )}

                            {/* AI Analysis Tags */}
                            {(message.intent ?? message.sentiment ?? message.urgency) && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {message.intent && (
                                  <Badge variant={getIntentBadgeVariant(message.intent)} className="text-xs">
                                    Intent: {message.intent}
                                  </Badge>
                                )}
                                {message.sentiment && (
                                  <Badge variant={getSentimentBadgeVariant(message.sentiment)} className="text-xs">
                                    Sentiment: {message.sentiment}
                                  </Badge>
                                )}
                                {message.urgency && (
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ${
                                      message.urgency === "high" 
                                        ? "border-red-200 bg-red-50 text-red-700" 
                                        : message.urgency === "medium"
                                        ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                                        : "border-gray-200 bg-gray-50 text-gray-700"
                                    }`}
                                  >
                                    Urgency: {message.urgency}
                                  </Badge>
                                )}
                                {message.intentConfidence !== null && message.intentConfidence !== undefined && (
                                  <Badge variant="outline" className="text-xs">
                                    Confidence: {Math.round(message.intentConfidence * 100)}%
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                      <div className="text-center">
                        <RiMailLine className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                        <p className="text-sm text-gray-500">No messages found</p>
                      </div>
                    </div>
                  )}
                </div>
                  </div>
                </TabsContent>

                <TabsContent value="touchpoints" className="flex-1 overflow-y-auto p-6 mt-0">
                  {conversation.accountId ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-4 text-lg font-semibold text-gray-900">
                        Related Touchpoints
                      </h3>
                      <AccountTouchpointsSection
                        accountId={conversation.accountId}
                        accountName={conversation.account?.name ?? "Unknown Account"}
                        currentTouchpointId={conversation.id}
                        preloadedData={touchpointsData}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                      <p className="text-sm text-gray-500">No account associated with this thread</p>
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

