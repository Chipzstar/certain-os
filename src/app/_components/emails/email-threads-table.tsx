"use client";

import { RiDownloadLine, RiMailLine, RiMagicLine } from "@remixicon/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { api, type RouterOutputs } from "~/trpc/react";
import { ThreadDetailDrawer } from "./thread-detail-drawer";

type EmailConversation = RouterOutputs["emails"]["getConversations"][number];

interface EmailThreadsTableProps {
  conversations: EmailConversation[];
  bdrFilter?: string;
  onBdrFilterChange: (bdrId: string | undefined) => void;
  timeFilter: "last7" | "last30" | "last90" | "quarter";
  onTimeFilterChange: (
    filter: "last7" | "last30" | "last90" | "quarter",
  ) => void;
  intentFilter?: string;
  onIntentFilterChange: (
    intent:
      | "interested"
      | "question"
      | "reschedule"
      | "not-interested"
      | "out-of-office"
      | undefined,
  ) => void;
  isLoading?: boolean;
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInHours = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60),
  );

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
  isLoading = false,
}: EmailThreadsTableProps) {
  const router = useRouter();
  const { data: teamMembers = [] } = api.teams.getTeamMembers.useQuery();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(conversations.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedConversations = conversations.slice(startIndex, endIndex);

  // Handle BDR filter change
  function handleBdrFilterChange(value: string) {
    setCurrentPage(1); // Reset to first page when filter changes
    if (value === "all") {
      onBdrFilterChange(undefined);
    } else {
      onBdrFilterChange(value);
    }
  }

  // Handle time filter change
  function handleTimeFilterChange(value: string) {
    setCurrentPage(1); // Reset to first page when filter changes
    onTimeFilterChange(value as "last7" | "last30" | "last90" | "quarter");
  }

  // Handle intent filter change
  function handleIntentFilterChange(
    value:
      | "interested"
      | "question"
      | "reschedule"
      | "not-interested"
      | "out-of-office"
      | "all",
  ) {
    setCurrentPage(1); // Reset to first page when filter changes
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
              <Button 
                variant="outline" 
                size="default"
                onClick={() => router.push("/emails/insights")}
              >
                <RiMagicLine className="mr-2 h-4 w-4" />
                View Insights
              </Button>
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
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                        <p className="text-sm text-gray-500">
                          Loading email threads...
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedConversations.length === 0 ? (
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
                  paginatedConversations.map((conversation) => {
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
                          <div className="flex items-center gap-3">
                            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={
                                  conversation.bdr?.image ??
                                  "https://ui-avatars.com/api/?name=" +
                                    conversation.bdr?.name
                                }
                                alt={conversation.bdr?.name}
                                className="h-full w-full object-cover"
                              />
                            </div>

                            <div className="text-gray-700">
                              {conversation.bdr?.name ??
                                `BDR ${conversation.bdrId.slice(0, 8)}`}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {formatTimeAgo(new Date(conversation.lastMessageAt))}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-gray-700">
                          {conversation.messageCount}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge
                            variant={
                              conversation.latestIntent === "interested"
                                ? "success"
                                : conversation.latestIntent === "not-interested"
                                  ? "error"
                                  : conversation.latestIntent === "question"
                                    ? "warning"
                                    : conversation.latestIntent === "reschedule"
                                      ? "neutral"
                                      : conversation.latestIntent === "out-of-office"
                                        ? "lavender"
                                    : "gray"
                            }
                          >
                            {conversation.latestIntent ?? "Unknown"}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge
                            variant={
                              conversation.latestSentiment === "positive"
                                ? "success"
                                : conversation.latestSentiment === "negative"
                                  ? "error"
                                  : "gray"
                            }
                          >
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center p-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) {
                          setCurrentPage(currentPage - 1);
                        }
                      }}
                      className={
                        currentPage <= 1 ? "pointer-events-none opacity-50" : ""
                      }
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => {
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(page);
                              }}
                              isActive={currentPage === page}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }
                      return null;
                    },
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) {
                          setCurrentPage(currentPage + 1);
                        }
                      }}
                      className={
                        currentPage >= totalPages
                          ? "pointer-events-none opacity-50"
                          : ""
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
