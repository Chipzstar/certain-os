"use client";

import * as React from "react";
import { useState, useRef } from "react";
import { FilterX } from "lucide-react";
import { CustomCard } from "~/components/CustomCard";
import { EmailsDataTable, type EmailsDataTableHandle } from "~/components/emails-data-table";
import { Button } from "~/components/ui/button";
import { type RouterOutputs } from "~/trpc/react";
import { ThreadDetailDrawer } from "./thread-detail-drawer";

type EmailConversation = RouterOutputs["emails"]["getConversations"][number];

interface EmailThreadsTableProps {
  conversations: EmailConversation[];
  isLoading?: boolean;
}

export function EmailThreadsTable({
  conversations,
  isLoading = false,
}: EmailThreadsTableProps) {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const tableRef = useRef<EmailsDataTableHandle>(null);

  function handleThreadClick(conversation: EmailConversation) {
    setSelectedThreadId(conversation.id);
    setDrawerOpen(true);
  }

  function handleClearFilters() {
    if (tableRef.current) {
      tableRef.current.clearAllFilters();
    }
  }

  return (
    <>
      <ThreadDetailDrawer
        conversationId={selectedThreadId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <section className="mb-8">
        <CustomCard className="rounded-none border-l-0 border-r-0 border-t-0">
          <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-4">
            <h3 className="text-lg font-semibold text-gray-900">Email Threads</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-8 gap-2 text-gray-600 hover:text-gray-900"
            >
              <FilterX className="h-4 w-4" />
              Clear all filters
            </Button>
          </div>
          <EmailsDataTable
            ref={tableRef}
            data={conversations}
            isLoading={isLoading}
            onRowClick={handleThreadClick}
          />
        </CustomCard>
      </section>
    </>
  );
}
