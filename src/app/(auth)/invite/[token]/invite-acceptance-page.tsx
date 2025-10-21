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
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto max-w-md space-y-6 px-6">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100">
            <RiTeamLine className="h-8 w-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Team Invitation</h1>
          <p className="mt-2 text-gray-600">
            You&apos;ve been invited to join a team
          </p>
        </div>

        {/* Invite Details Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <RiUserLine className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{invite.teamName}</p>
                <p className="text-sm text-gray-600">Team</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invited by:</span>
                  <span className="font-medium text-gray-900">{invite.invitedBy.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium text-gray-900">{invite.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Expires:</span>
                  <span className="font-medium text-gray-900">
                    {format(invite.expiresAt, "MM/dd/yyyy")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={handleAcceptInvite}
            disabled={rejectInviteMutation.isPending}
            className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <RiCheckLine className="mr-2 h-4 w-4" />
            Accept Invitation
          </Button>
          
          <Button
            onClick={handleRejectInvite}
            disabled={rejectInviteMutation.isPending}
            variant="outline"
            className="w-full"
          >
            <RiCloseLine className="mr-2 h-4 w-4" />
            {rejectInviteMutation.isPending ? "Declining..." : "Decline Invitation"}
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            By accepting this invitation, you agree to join the team and will have access to team resources.
          </p>
        </div>
      </div>
    </div>
  );
}

