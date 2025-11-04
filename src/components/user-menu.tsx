"use client";

import { RiFileCopyLine, RiLogoutBoxLine, RiNodeTree, RiPlugLine, RiShieldUserLine } from "@remixicon/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { authClient, useSession } from "~/lib/auth-client";
import { cn } from "~/lib/utils";

interface UserMenuProps {
  isAdmin: boolean;
  collapsed?: boolean;
}

export function UserMenu({ isAdmin, collapsed = false }: UserMenuProps) {
  const router = useRouter();
  const { data: session } = useSession();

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

  if (!session) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start space-x-3 rounded-md p-2.5 hover:bg-gray-50",
            {
              "justify-center p-2": collapsed,
            }
          )}
        >
          <div className="relative">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white",
                {
                  "h-6 w-6": collapsed,
                }
              )}
            >
              <span className="text-sm font-semibold">
                {session.user.name?.[0]?.toUpperCase() ?? "U"}
              </span>
            </div>
            <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white bg-green-500"></div>
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 text-left">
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
          <Link href="/settings/mappings" className="cursor-pointer">
            <RiNodeTree className="mr-2 h-4 w-4" />
            <span>Touchpoint Mappings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
          <RiLogoutBoxLine className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

