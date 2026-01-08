"use client";

import { RiFileCopyLine, RiLogoutBoxLine, RiPlugLine, RiSettings4Line, RiShieldUserLine, RiUserSharedLine, RiUserUnfollowLine } from "@remixicon/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { authClient, useSession } from "~/lib/auth-client";
import { cn } from "~/lib/utils";

interface UserMenuProps {
  isAdmin: boolean;
  collapsed?: boolean;
}

export function UserMenu({ isAdmin, collapsed = false }: UserMenuProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [impersonateDialogOpen, setImpersonateDialogOpen] = useState(false);
  const [userIdToImpersonate, setUserIdToImpersonate] = useState("");
  const [isImpersonating, setIsImpersonating] = useState(false);

  const isCurrentlyImpersonating = session?.session?.impersonatedBy;

  async function handleSignOut() {
    try {
      await authClient.signOut();
      toast.success("Signed out successfully");
      router.push("/sign-in");
      router.refresh();
    } catch (error) {
      toast.error("Failed to sign out");
      console.error(error);
    }
  }

  function handleCopyUserId() {
    if (session?.user?.id) {
      void navigator.clipboard.writeText(session.user.id);
      toast.success("User ID copied to clipboard");
    }
  }

  async function handleImpersonate() {
    if (!userIdToImpersonate.trim()) {
      toast.error("Please enter a user ID");
      return;
    }

    try {
      setIsImpersonating(true);
      const result = await authClient.admin.impersonateUser({
        userId: userIdToImpersonate.trim(),
      });

      if (result.error) {
        toast.error(result.error.message ?? "Failed to impersonate user");
        return;
      }

      window.location.reload();
      toast.success("Successfully impersonating user");
      setImpersonateDialogOpen(false);
      setUserIdToImpersonate("");
    } catch (error) {
      toast.error("Failed to impersonate user");
      console.error(error);
    } finally {
      setIsImpersonating(false);
    }
  }

  async function handleStopImpersonating() {
    try {
      const result = await authClient.admin.stopImpersonating();

      if (result.error) {
        toast.error(result.error.message ?? "Failed to stop impersonating");
        return;
      }

      window.location.reload();
      toast.success("Stopped impersonating user");
    } catch (error) {
      toast.error("Failed to stop impersonating");
      console.error(error);
    }
  }

  if (!session) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start space-x-3 rounded-md p-2.5 hover:bg-gray-50",
              {
                "justify-center p-2": collapsed,
                "border-2 border-orange-400 bg-orange-50 hover:bg-orange-100": isCurrentlyImpersonating,
              }
            )}
          >
            <div className="relative">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white",
                  {
                    "h-6 w-6": collapsed,
                    "from-orange-500 to-red-500": isCurrentlyImpersonating,
                  }
                )}
              >
                <span className="text-sm font-semibold">
                  {session.user.name?.[0]?.toUpperCase() ?? "U"}
                </span>
              </div>
              <div 
                className={cn(
                  "absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white bg-green-500",
                  {
                    "bg-orange-500": isCurrentlyImpersonating,
                  }
                )}
              ></div>
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 text-left">
                {isCurrentlyImpersonating && (
                  <div className="mb-0.5 text-xs font-semibold text-orange-600">
                    Impersonating
                  </div>
                )}
                <div className="truncate text-sm font-medium text-gray-900">
                  {session.user.name}
                </div>
                <div className="truncate text-xs text-gray-500">
                  {session.user.email}
                </div>
              </div>
            )}
          </Button>
        </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div>
            <div className="font-medium">{session.user.name}</div>
            <div className="text-xs font-normal text-muted-foreground">
              {session.user.email}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="truncate text-xs font-normal text-muted-foreground">
                ID: {session.user.id}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0"
                onClick={handleCopyUserId}
              >
                <RiFileCopyLine className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isAdmin && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/admin/users" className="cursor-pointer">
                <RiShieldUserLine className="mr-2 h-4 w-4" />
                <span>Manage Users</span>
              </Link>
            </DropdownMenuItem>
            {isCurrentlyImpersonating ? (
              <DropdownMenuItem
                onClick={handleStopImpersonating}
                className="cursor-pointer text-orange-600 focus:text-orange-600"
              >
                <RiUserUnfollowLine className="mr-2 h-4 w-4" />
                <span>Stop Impersonating</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                onClick={() => setImpersonateDialogOpen(true)}
                className="cursor-pointer"
              >
                <RiUserSharedLine className="mr-2 h-4 w-4" />
                <span>Impersonate User</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild>
          <Link href="/integrations" className="cursor-pointer">
            <RiPlugLine className="mr-2 h-4 w-4" />
            <span>Integrations</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings" className="cursor-pointer">
            <RiSettings4Line className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
          <RiLogoutBoxLine className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

      <Dialog open={impersonateDialogOpen} onOpenChange={setImpersonateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Impersonate User</DialogTitle>
            <DialogDescription>
              Enter the user ID of the user you want to impersonate. This will allow you to view and interact with the application as that user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                placeholder="Enter user ID..."
                value={userIdToImpersonate}
                onChange={(e) => setUserIdToImpersonate(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    void handleImpersonate();
                  }
                }}
              />
            </div>
            <div className="rounded-md bg-orange-50 p-3 text-sm text-orange-800">
              <strong>Warning:</strong> You will be able to perform actions as this user. Use this feature responsibly.
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setImpersonateDialogOpen(false);
                setUserIdToImpersonate("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => void handleImpersonate()}
              disabled={isImpersonating || !userIdToImpersonate.trim()}
            >
              {isImpersonating ? "Impersonating..." : "Impersonate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

