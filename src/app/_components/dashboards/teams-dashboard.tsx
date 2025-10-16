"use client";

import { TeamMembersTable, TeamsHeaderSection } from "../teams";
import { InviteMemberDialog } from "../teams/invite-member-dialog";
import { api } from "~/trpc/react";
import { useState } from "react";
import { toast } from "sonner";

interface TeamMember {
  id: string;
  name: string;
  email: string | null;
  image: string | null;
}

interface TeamsDashboardProps {
  members: TeamMember[];
}

export function TeamsDashboard({ members }: TeamsDashboardProps) {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  
  // Fetch invites data
  const { data: invites = [], refetch: refetchInvites } = api.invites.getInvites.useQuery({
    status: "pending",
    limit: 100,
  });

  const activeMembers = members.length; // All returned members are active
  const pendingInvites = invites.filter(invite => invite.status === "pending" && !invite.isExpired).length;

  function handleInviteMember() {
    setShowInviteDialog(true);
  }

  function handleInviteSuccess() {
    void refetchInvites().then(() => {
      toast.success("Invite sent successfully!");
    });
  }

  function handleRemoveMember(memberId: string) {
    // TODO: Implement actual remove API call
    console.log("Removing member:", memberId);
    alert("Remove functionality will be implemented soon!");
  }

  async function handleResendInvite(memberId: string) {
    // TODO: Implement actual resend API call
    console.log("Resending invite:", memberId);
    alert("Resend functionality will be implemented soon!");
  }

  return (
    <main className="relative min-h-screen w-full p-8">
      <TeamsHeaderSection
        totalMembers={members.length}
        activeMembers={activeMembers}
        pendingInvites={pendingInvites}
        onInviteMember={handleInviteMember}
      />

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
        <p className="mt-1 text-sm text-gray-600">
          View and manage all your team members and pending invitations
        </p>
      </div>

      <TeamMembersTable
        members={members}
        invites={invites}
        onRemoveMember={handleRemoveMember}
        onResendInvite={handleResendInvite}
      />

      <InviteMemberDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        onInviteSuccess={handleInviteSuccess}
      />
    </main>
  );
}



