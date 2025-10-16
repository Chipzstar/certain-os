"use client";

import { useState } from "react";
import {
  RiUserLine,
  RiCheckLine,
  RiMailLine,
  RiDownloadLine,
} from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { InviteMemberDialog } from "./invite-member-dialog";

interface TeamsHeaderSectionProps {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
  onInviteMember?: () => void;
}

export function TeamsHeaderSection({
  totalMembers,
  activeMembers,
  pendingInvites,
  onInviteMember,
}: TeamsHeaderSectionProps) {
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  function handleExport() {
    console.log("Exporting team data...");
    // TODO: Implement export functionality
  }

  function handleInviteClick() {
    if (onInviteMember) {
      onInviteMember();
    } else {
      setInviteDialogOpen(true);
    }
  }

  return (
    <>
      <div className="mb-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Team</h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage your BDR team members and invitations
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleExport}
              className="gap-2"
            >
              <RiDownloadLine className="h-4 w-4" />
              Export
            </Button>
            <Button
              onClick={handleInviteClick}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <RiUserLine className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Total Members Card */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                Total Members
              </span>
              <RiUserLine className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mb-2 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">
                {totalMembers}
              </span>
              <span className="text-sm text-gray-500">members</span>
            </div>
            <div className="text-sm text-gray-600">
              {activeMembers} active, {pendingInvites} pending
            </div>
          </div>

          {/* Active Members Card */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                Active Members
              </span>
              <RiCheckLine className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="mb-2 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">
                {activeMembers}
              </span>
              <span className="text-sm text-gray-500">active</span>
            </div>
            <div className="text-sm text-gray-600">
              Currently on your team
            </div>
          </div>

          {/* Pending Invites Card */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                Pending Invites
              </span>
              <RiMailLine className="h-5 w-5 text-amber-500" />
            </div>
            <div className="mb-2 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">
                {pendingInvites}
              </span>
              <span className="text-sm text-gray-500">invites</span>
            </div>
            <div className="text-sm text-gray-600">
              Waiting for acceptance
            </div>
          </div>
        </div>
      </div>

      <InviteMemberDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
      />
    </>
  );
}



