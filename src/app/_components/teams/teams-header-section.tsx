"use client";

import {
  RiCheckLine,
  RiMailLine,
  RiUserLine
} from "@remixicon/react";

interface TeamsHeaderSectionProps {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
}

export function TeamsHeaderSection({
  totalMembers,
  activeMembers,
  pendingInvites,
}: TeamsHeaderSectionProps) {
  return (
    <div className="mb-8">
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
          <div className="text-sm text-gray-600">Currently on your team</div>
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
          <div className="text-sm text-gray-600">Waiting for acceptance</div>
        </div>
      </div>
    </div>
  );
}
