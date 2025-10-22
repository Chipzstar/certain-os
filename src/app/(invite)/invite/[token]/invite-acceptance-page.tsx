"use client";

import { RiCheckLine, RiCloseLine, RiUserLine, RiTeamLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { format } from "date-fns";

interface InviteData {
  id: string;
  email: string;
  teamName: string;
  invitedBy: {
    name: string;
    email: string;
  };
  expiresAt: Date;
}

interface InviteAcceptancePageProps {
  invite: InviteData;
}

export function InviteAcceptancePage({ invite }: InviteAcceptancePageProps) {
  const router = useRouter();

  const checkUserExistsMutation = api.invites.checkUserExists.useQuery(
    { email: invite.email },
    { enabled: false }
  );

  const rejectInviteMutation = api.invites.rejectInvite.useMutation({
    onSuccess: () => {
      toast.success("Invite declined", {
        description: "You have declined the team invitation.",
      });
      router.push("/");
    },
    onError: (error) => {
      toast.error("Failed to decline invite", {
        description: error.message,
      });
    },
  });

  async function handleAcceptInvite() {
    try {
      // Check if user already exists
      const result = await checkUserExistsMutation.refetch();
      const userExists = result.data?.exists ?? false;

      const params = new URLSearchParams({
        inviteId: invite.id,
        email: invite.email,
        teamName: invite.teamName,
      });

      if (userExists) {
        // User exists, redirect to sign-in page
        router.push(`/invite/${invite.id}/sign-in?${params.toString()}`);
      } else {
        // User doesn't exist, redirect to signup page
        router.push(`/invite/${invite.id}/signup?${params.toString()}`);
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
      console.error(error);
    }
  }

  function handleRejectInvite() {
    rejectInviteMutation.mutate({ inviteId: invite.id });
  }

  return (
    <div className="mx-auto max-w-lg space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 shadow-lg">
          <RiTeamLine className="h-10 w-10 text-indigo-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Team Invitation</h1>
        <p className="mt-3 text-lg text-slate-600">
          You&apos;ve been invited to join a team
        </p>
      </div>

      {/* Invite Details Card */}
      <div className="rounded-2xl border-0 bg-white/80 backdrop-blur-sm p-8 shadow-xl">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <RiUserLine className="h-6 w-6 text-slate-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900">{invite.teamName}</p>
              <p className="text-sm text-slate-600">Team</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Invited by:</span>
                <span className="font-medium text-slate-900">{invite.invitedBy.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Email:</span>
                <span className="font-medium text-slate-900">{invite.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Expires:</span>
                <span className="font-medium text-slate-900">
                  {format(invite.expiresAt, "MMM dd, yyyy")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        <Button
          onClick={handleAcceptInvite}
          disabled={rejectInviteMutation.isPending}
          className="w-full h-12 bg-indigo-600 text-white hover:bg-indigo-700 font-medium text-base"
        >
          <RiCheckLine className="mr-2 h-5 w-5" />
          Accept Invitation
        </Button>
        
        <Button
          onClick={handleRejectInvite}
          disabled={rejectInviteMutation.isPending}
          variant="outline"
          className="w-full h-12 border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-base"
        >
          <RiCloseLine className="mr-2 h-5 w-5" />
          {rejectInviteMutation.isPending ? "Declining..." : "Decline Invitation"}
        </Button>
      </div>

      {/* Footer */}
      <div className="text-center">
        <p className="text-sm text-slate-500 leading-relaxed">
          By accepting this invitation, you agree to join the team and will have access to team resources.
        </p>
      </div>
    </div>
  );
}

