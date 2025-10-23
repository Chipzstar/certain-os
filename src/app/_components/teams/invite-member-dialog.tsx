"use client";

import { useState } from "react";
import { RiMailLine, RiUserAddLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { api } from "~/trpc/react";
import { toast } from "sonner";

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInviteSuccess?: () => void;
}

export function InviteMemberDialog({
  open,
  onOpenChange,
  onInviteSuccess,
}: InviteMemberDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"bdr" | "bdm">("bdr");
  const [error, setError] = useState("");

  const createInviteMutation = api.invites.createInvite.useMutation({
    onSuccess: (data) => {
      toast.success("Invite sent successfully!", {
        description: `An invitation has been sent to ${data.email}`,
      });
      // Reset form and close dialog
      setEmail("");
      setRole("bdr");
      setError("");
      onOpenChange(false);
      onInviteSuccess?.();
    },
    onError: (error) => {
      setError(error.message);
      toast.error("Failed to send invite", {
        description: error.message,
      });
    },
  });

  async function handleInvite() {
    setError("");

    // Basic email validation
    if (!email?.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    createInviteMutation.mutate({
      email,
      role,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RiUserAddLine className="h-5 w-5 text-indigo-600" />
            Invite Team Member
          </DialogTitle>
          <DialogDescription>
            Send an invitation to add a new team member to your team. They will
            receive an email with instructions to join.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="bdr@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={createInviteMutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as "bdr" | "bdm")}
              disabled={createInviteMutation.isPending}
            >
              <SelectTrigger id="role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bdrs">
                  BDR (Business Development Reps)
                </SelectItem>
                <SelectItem value="bdms">
                  BDM (Business Development Managers)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="rounded-lg bg-indigo-50 p-4">
            <div className="flex items-start gap-3">
              <RiMailLine className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div className="text-sm text-indigo-800">
                <p className="font-medium">What happens next?</p>
                <ul className="mt-2 space-y-1 text-indigo-700">
                  <li>• They&apos;ll receive an email invitation</li>
                  <li>• Link expires in 7 days</li>
                  <li>• You can resend if needed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={createInviteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleInvite}
            disabled={createInviteMutation.isPending}
          >
            {createInviteMutation.isPending ? "Sending..." : "Send Invite"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
