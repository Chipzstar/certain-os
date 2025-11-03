"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { CallsDataTable } from "~/components/calls-data-table";
import { type RouterOutputs } from "~/trpc/react";
import { CallDetailDrawer } from "./call-detail-drawer";

type Call = RouterOutputs["calls"]["getCalls"][number];
type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];

interface CallsTableProps {
  calls: Call[];
  teamMembers: TeamMember[];
  bdrFilter?: string;
  onBdrFilterChange: (bdrId: string | undefined) => void;
  isLoading?: boolean;
}

export function CallsTable({
  calls,
  teamMembers: _teamMembers,
  bdrFilter: _bdrFilter,
  onBdrFilterChange: _onBdrFilterChange,
  isLoading = false,
}: CallsTableProps) {
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleCallClick(call: Call) {
    setSelectedCallId(call.id);
    setDrawerOpen(true);
  }

  return (
    <>
      <CallDetailDrawer
        callId={selectedCallId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <section className="mb-8">
        <CustomCard className="rounded-none border-l-0 border-r-0 border-t-0">
          <CallsDataTable
            data={calls}
            isLoading={isLoading}
            onRowClick={handleCallClick}
          />
        </CustomCard>
      </section>
    </>
  );
}
