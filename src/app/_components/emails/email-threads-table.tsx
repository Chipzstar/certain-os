"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { EmailsDataTable } from "~/components/emails-data-table";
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

  function handleThreadClick(conversation: EmailConversation) {
    setSelectedThreadId(conversation.id);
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
        <CustomCard className="rounded-none border-l-0 border-r-0 border-t-0">
          <EmailsDataTable
            data={conversations}
            isLoading={isLoading}
            onRowClick={handleThreadClick}
          />
        </CustomCard>
      </section>
    </>
  );
}
