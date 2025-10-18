"use client";

import { TeamMembersGrid, TeamsHeaderSection } from "../teams";
import { InviteMemberDialog } from "../teams/invite-member-dialog";
import { api, type RouterOutputs } from "~/trpc/react";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "~/components/ui/button";
import { RiDownloadLine, RiUserLine } from "@remixicon/react";

interface TeamsDashboardProps {
  members: RouterOutputs["teams"]["getTeamMembers"];
  invites: RouterOutputs["invites"]["getInvites"];
}

export function TeamsDashboard({ members, invites }: TeamsDashboardProps) {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const router = useRouter();
  const utils = api.useUtils();
  const activeMembers = members.length; // All returned members are active
  const pendingInvites = invites.filter(
    (invite) => invite.status === "pending" && !invite.isExpired,
  ).length;

  const { mutate: removeMember } = api.teams.removeMember.useMutation({
    onSuccess: () => {
      toast.success("Member removed successfully!");
      router.refresh();
    },
    onError: (error) => {
      toast.error("Failed to remove member", { description: error.message });
    },
  });
  function handleExport() {
    console.log("Exporting team data...");
    // TODO: Implement export functionality
  }
  function handleInviteSuccess() {
    void utils.invites.getInvites.invalidate({
      status: "pending",
      limit: 100,
    });
  }

  function handleRemoveMember(memberId: string) {
    removeMember({ memberId });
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
      />

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
        <p className="mt-1 text-sm text-gray-600">
          View and manage all your team members and pending invitations
        </p>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <RiDownloadLine className="h-4 w-4" />
            Export
          </Button>
          <Button
            onClick={() => setShowInviteDialog(true)}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <RiUserLine className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
        </div>
      </div>

      <TeamMembersGrid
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
