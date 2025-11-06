"use client";

import { RiDownloadLine, RiUserLine, RiSettings3Line } from "@remixicon/react";
import { MoreVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { api, type RouterOutputs } from "~/trpc/react";
import { TeamMembersGrid } from "../teams";
import { InviteMemberDialog } from "../teams/invite-member-dialog";

interface TeamsDashboardProps {
  members: RouterOutputs["teams"]["getTeamMembers"];
  invites: RouterOutputs["invites"]["getInvites"];
}

export function TeamsDashboard({ members, invites }: TeamsDashboardProps) {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const router = useRouter();
  const utils = api.useUtils();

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

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
          <p className="mt-1 text-sm text-gray-600">
            View and manage all your team members and pending invitations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setShowInviteDialog(true)}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <RiUserLine className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open actions menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExport}>
                <RiDownloadLine className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/settings")}>
                <RiSettings3Line className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <TeamMembersGrid
        members={members}
        invites={invites}
        onRemoveMember={handleRemoveMember}
      />

      <InviteMemberDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        onInviteSuccess={handleInviteSuccess}
      />
    </main>
  );
}
