"use client";

import {
  RiAlarmWarningLine,
  RiBrush2Line,
  RiBuilding2Line,
  RiFileTextLine,
  RiHeartPulseLine,
  RiHomeLine,
  RiLineChartLine,
  RiLockLine,
  RiMailLine,
  RiPhoneLine,
  RiRobotLine,
  RiShieldLine,
  RiShieldUserLine,
  RiTeamLine,
  RiVidiconLine
} from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "~/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { UserMenu } from "~/components/user-menu";
import { useSession } from "~/lib/auth-client";
import { cn } from "~/lib/utils";

const mainNavItems = [
  {
    title: "Home",
    url: "/",
    icon: RiHomeLine,
    adminOnly: false,
    hidden: false,
  },
  {
    title: "Forecasts",
    url: "/forecasts",
    icon: RiLineChartLine,
    adminOnly: true,
    hidden: true,
  },
  {
    title: "Pipeline Health",
    url: "/pipeline-health",
    icon: RiHeartPulseLine,
    adminOnly: true,
    hidden: true,
  },
  {
    title: "Meetings",
    url: "/meetings",
    icon: RiVidiconLine,
    adminOnly: false,
  },
  {
    title: "Calls",
    url: "/calls",
    icon: RiPhoneLine,
    adminOnly: false,
  },
  {
    title: "Emails",
    url: "/emails",
    icon: RiMailLine,
    adminOnly: false,
  },
];

const additionalNavItems = [
  {
    title: "Recovery Alerts",
    url: "/recovery-alerts",
    icon: RiAlarmWarningLine,
    adminOnly: true,
    hidden: true,
  },
  {
    title: "CRM Hygiene",
    url: "/crm-hygiene",
    icon: RiBrush2Line,
    adminOnly: true,
    hidden: true,
  },
];

const settingsItems = [
  {
    title: "Agent Actions",
    url: "/agents",
    icon: RiRobotLine,
    adminOnly: true,
    hidden: false,
  },
  {
    title: "Reports",
    url: "/reports",
    icon: RiFileTextLine,
    adminOnly: false,
  },
  {
    title: "Teams",
    url: "/teams",
    icon: RiTeamLine,
    adminOnly: false,
  },
  {
    title: "Permissions",
    url: "/permissions",
    icon: RiShieldLine,
    adminOnly: true,
    hidden: true,
  },
];

const adminItems = [
  {
    title: "Accounts",
    url: "/accounts",
    icon: RiBuilding2Line,
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: RiShieldUserLine,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { data: session } = useSession();
  const isAdmin = Boolean(session?.user?.role === "admin" || session?.session?.impersonatedBy);
  const router = useRouter();

  return (
    <Sidebar collapsible="icon" className="border-r border-gray-200">
      <SidebarHeader
        className={cn("border-b border-gray-100 py-6 pr-2 pl-4", {
          "p-4": state === "collapsed",
        })}
      >
        {state === "collapsed" ? (
          <div className="flex w-full items-center justify-center">
            <SidebarTrigger />
          </div>
        ) : (
          <div
            className="flex cursor-pointer items-center space-x-2"
            role="button"
            tabIndex={0}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg">
              <Image src="/logo.svg" alt="CertainOS" width={32} height={32} />
            </div>
            <div className="flex w-full items-center justify-between space-x-2">
              <div
                className="group-data-[collapsible=icon]:hidden"
                onClick={() => {
                  router.replace("/");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.replace("/");
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <Image
                  src="/logo_text.png"
                  alt="CertainOS"
                  width={75}
                  height={24}
                />
              </div>
              <SidebarTrigger />
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent
        className={cn("px-3 py-4", {
          "px-4": state === "collapsed",
        })}
      >
        <SidebarMenu className="gap-0.5">
          {mainNavItems
            .filter((item) => !item.hidden)
            .map((item) => {
              const isRestricted = item.adminOnly && !isAdmin;
              return (
                <SidebarMenuItem key={item.title}>
                  <Tooltip disableHoverableContent={state === "expanded"}>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton
                        asChild={!isRestricted}
                        isActive={pathname === item.url}
                        className={cn(
                          "h-10 gap-x-3 text-sm font-medium text-gray-600",
                          isRestricted && "cursor-not-allowed opacity-50",
                        )}
                        disabled={isRestricted}
                      >
                        {isRestricted ? (
                          <>
                            <RiLockLine className="h-4 w-4" />
                            <span>{item.title}</span>
                          </>
                        ) : (
                          <Link href={item.url}>
                            <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                            <span>{item.title}</span>
                          </Link>
                        )}
                      </SidebarMenuButton>
                    </TooltipTrigger>
                    {state === "collapsed" && (
                      <TooltipContent side="right">
                        <p>{isRestricted ? "Coming Soon" : item.title}</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </SidebarMenuItem>
              );
            })}

          {additionalNavItems
            .filter((item) => !item.hidden)
            .map((item) => {
              const isRestricted = item.adminOnly && !isAdmin;
              return (
                <SidebarMenuItem key={item.title}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton
                        asChild={!isRestricted}
                        isActive={pathname === item.url}
                        className={cn(
                          "h-10 gap-x-3 text-sm font-medium text-gray-600",
                          isRestricted && "cursor-not-allowed opacity-50",
                        )}
                        disabled={isRestricted}
                      >
                        {isRestricted ? (
                          <>
                            <RiLockLine className="h-4 w-4 text-gray-400" />
                            <span>{item.title}</span>
                          </>
                        ) : (
                          <Link href={item.url}>
                            <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                            <span>{item.title}</span>
                          </Link>
                        )}
                      </SidebarMenuButton>
                    </TooltipTrigger>
                    {state === "collapsed" && (
                      <TooltipContent side="right">
                        <p>{isRestricted ? "Coming Soon" : item.title}</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </SidebarMenuItem>
              );
            })}
        </SidebarMenu>

        {/* Settings Section */}
        <SidebarGroup className="mt-3">
          <SidebarGroupLabel className="mb-1 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Settings
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {settingsItems
                .filter((item) => !item.hidden)
                .map((item) => {
                  const isRestricted = item.adminOnly && !isAdmin;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SidebarMenuButton
                            asChild={!isRestricted}
                            isActive={pathname === item.url}
                            className={cn(
                              "h-10 gap-x-3 text-sm font-medium text-gray-600",
                              isRestricted && "cursor-not-allowed opacity-50",
                            )}
                            disabled={isRestricted}
                          >
                            {isRestricted ? (
                              <>
                                <RiLockLine className="h-4 w-4 text-gray-400" />
                                <span>{item.title}</span>
                              </>
                            ) : (
                              <Link href={item.url}>
                                <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                                <span>{item.title}</span>
                              </Link>
                            )}
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        {state === "collapsed" && (
                          <TooltipContent side="right">
                            <p>{isRestricted ? "Coming Soon" : item.title}</p>
                          </TooltipContent>
                        )}
                        {state === "expanded" && isRestricted && (
                          <TooltipContent side="right">
                            <p>Coming Soon</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </SidebarMenuItem>
                  );
                })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin Section - Only visible to admins */}
        {isAdmin && (
          <SidebarGroup className="mt-3">
            <SidebarGroupLabel className="mb-1 text-xs font-semibold tracking-wider text-gray-400 uppercase">
              Admin
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <SidebarMenuButton
                          asChild
                          isActive={pathname === item.url}
                          className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                        >
                          <Link href={item.url}>
                            <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </TooltipTrigger>
                      {state === "collapsed" && (
                        <TooltipContent side="right">
                          <p>{item.title}</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter
        className={cn("border-t border-gray-100 p-3", {
          "p-2": state === "collapsed",
        })}
      >
        <UserMenu isAdmin={isAdmin} collapsed={state === "collapsed"} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
