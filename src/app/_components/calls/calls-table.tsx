"use client";

import * as React from "react";
import { useState, useRef } from "react";
import { FilterX } from "lucide-react";
import { CustomCard } from "~/components/CustomCard";
import { CallsDataTable, type CallsDataTableHandle } from "~/components/calls-data-table";
import { Button } from "~/components/ui/button";
import { type RouterOutputs } from "~/trpc/react";
import { CallDetailDrawer } from "./call-detail-drawer";

type Call = RouterOutputs["calls"]["getCalls"][number];
type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];

interface CallsTableProps {
  calls: Call[];
  teamMembers: TeamMember[];
  isLoading?: boolean;
}

export function CallsTable({
  calls,
  teamMembers: _teamMembers,
  isLoading = false,
}: CallsTableProps) {
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const tableRef = useRef<CallsDataTableHandle>(null);

  function handleCallClick(call: Call) {
    setSelectedCallId(call.id);
    setDrawerOpen(true);
  }

  const handleClearFilters = React.useCallback(() => {
    tableRef.current?.clearAllFilters();
  }, []);

  return (
    <>
      <CallDetailDrawer
        callId={selectedCallId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <section className="mb-8">
        <CustomCard className="rounded-none border-l-0 border-r-0 border-t-0">
          <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-4">
            <h3 className="text-lg font-semibold text-gray-900">Calls</h3>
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
          <CallsDataTable
            ref={tableRef}
            data={calls}
            isLoading={isLoading}
            onRowClick={handleCallClick}
          />
        </CustomCard>
      </section>
    </>
  );
}
