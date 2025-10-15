"use client";

import { useState } from "react";
import { RiDownloadLine, RiMailLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { api, type RouterOutputs } from "~/trpc/react";
import { ThreadDetailDrawer } from "./thread-detail-drawer";

type EmailConversation = RouterOutputs["emails"]["getConversations"]["conversations"][number];

interface EmailThreadsTableProps {
  conversations: EmailConversation[];
  bdrFilter?: string;
  onBdrFilterChange: (bdrId: string | undefined) => void;
  timeFilter: "last7" | "last30" | "last90" | "quarter";
  onTimeFilterChange: (
    filter: "last7" | "last30" | "last90" | "quarter",
  ) => void;
  intentFilter?: string;
  onIntentFilterChange: (intent: string | undefined) => void;
}

function getIntentBadgeVariant(intent?: string): "default" | "success" | "warning" | "error" | "info" {
  switch (intent) {
    case "interested":
      return "success";
    case "question":
      return "info";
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

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return "Just now";
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInHours < 48) return "Yesterday";
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return date.toLocaleDateString();
}

export function EmailThreadsTable({
  conversations,
  bdrFilter,
  onBdrFilterChange,
  timeFilter,
  onTimeFilterChange,
  intentFilter,
  onIntentFilterChange,
}: EmailThreadsTableProps) {
  const { data: teamMembers = [] } = api.teams.getTeamMembers.useQuery();
  const utils = api.useUtils();
  
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Handle BDR filter change
  function handleBdrFilterChange(value: string) {
    if (value === "all") {
      onBdrFilterChange(undefined);
      void utils.emails.getConversations.invalidate();
    } else {
      onBdrFilterChange(value);
      void utils.emails.getConversations.invalidate();
    }
  }

  // Handle time filter change
  function handleTimeFilterChange(value: string) {
    onTimeFilterChange(value as "last7" | "last30" | "last90" | "quarter");
    void utils.emails.getConversations.invalidate();
  }

  // Handle intent filter change
  function handleIntentFilterChange(value: string) {
    if (value === "all") {
      onIntentFilterChange(undefined);
    } else {
      onIntentFilterChange(value);
    }
  }

  // Handle thread click
  function handleThreadClick(threadId: string) {
    setSelectedThreadId(threadId);
    setDrawerOpen(true);
  }

  return (
    <>
      <ThreadDetailDrawer
        conversationId={selectedThreadId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <section className="mb-8">
        <div className="rounded-lg border border-gray-200 bg-white">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Email Threads
            </h2>
            <div className="flex items-center gap-3">
              <Select
                value={bdrFilter ?? "all"}
                onValueChange={handleBdrFilterChange}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All BDRs" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All BDRs</SelectItem>
                  {teamMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={intentFilter ?? "all"}
                onValueChange={handleIntentFilterChange}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Intents" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Intents</SelectItem>
                  <SelectItem value="interested">Interested</SelectItem>
                  <SelectItem value="question">Question</SelectItem>
                  <SelectItem value="reschedule">Reschedule</SelectItem>
                  <SelectItem value="not-interested">Not Interested</SelectItem>
                  <SelectItem value="out-of-office">Out of Office</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeFilter} onValueChange={handleTimeFilterChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Last 30 Days" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="last7">Last 7 Days</SelectItem>
                  <SelectItem value="last30">Last 30 Days</SelectItem>
                  <SelectItem value="last90">Last 90 Days</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="default">
                <span>Export</span>
                <RiDownloadLine className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-200 bg-gray-50">
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Subject
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Prospect
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    BDR
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Last Reply
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Messages
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Intent
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Sentiment
                  </TableHead>
                  <TableHead className="px-6 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <RiMailLine className="mb-3 h-12 w-12 text-gray-400" />
                        <p className="text-sm text-gray-500">
                          No email threads found
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  conversations.map((conversation) => {
                    // Get the primary prospect (first participant that's not the BDR)
                    const prospect = conversation.participants?.[0];
                    
                    return (
                      <TableRow
                        key={conversation.id}
                        className="cursor-pointer border-b border-gray-200 hover:bg-gray-50"
                        onClick={() => handleThreadClick(conversation.id)}
                      >
                        <TableCell className="px-6 py-4">
                          <div className="max-w-xs truncate font-medium text-gray-900">
                            {conversation.subject}
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="text-gray-700">
                            {prospect?.name ?? prospect?.email ?? "Unknown"}
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="text-gray-700">
                            {/* Would typically fetch BDR name from user table */}
                            BDR {conversation.bdrId.slice(0, 8)}
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {formatTimeAgo(new Date(conversation.lastMessageAt))}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {conversation.messageCount}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge variant={
                            conversation.latestIntent === "interested" ? "success" :
                            conversation.latestIntent === "not-interested" ? "error" :
                            conversation.latestIntent === "question" ? "warning" :
                            "default"
                          }>
                            {conversation.latestIntent ?? "Unknown"}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge variant={
                            conversation.latestSentiment === "positive" ? "success" :
                            conversation.latestSentiment === "negative" ? "error" :
                            "default"
                          }>
                            {conversation.latestSentiment ?? "Unknown"}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleThreadClick(conversation.id);
                            }}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
    </>
  );
}

