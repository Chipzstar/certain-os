"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiHomeLine,
  RiLineChartLine,
  RiHeartPulseLine,
  RiAlarmWarningLine,
  RiBrush2Line,
  RiRobotLine,
  RiPlugLine,
  RiShieldLine,
  RiArrowDownSLine,
  RiShieldUserLine,
  RiLockLine,
  RiTeamLine,
  RiMailLine,
  RiVideoLine,
  RiPhoneLine,
} from "@remixicon/react";
import Image from "next/image";
import { UserMenu } from "~/components/user-menu";
import { useSession } from "~/lib/auth-client";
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "~/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { cn } from "~/lib/utils";

const mainNavItems = [
  {
    title: "Home",
    url: "/",
    icon: RiHomeLine,
    adminOnly: true,
    hidden: true,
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
];

const meetingsItems = [
  { title: "Insights", url: "/meetings", adminOnly: false },
];

const callsItems = [
  { title: "Insights", url: "/calls", adminOnly: false },
];

const emailsItems = [
  { title: "Follow-ups", url: "/emails", adminOnly: false },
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
    title: "AI Agents",
    url: "/agents",
    icon: RiRobotLine,
    adminOnly: true,
    hidden: true,
  },
  {
    title: "Integrations",
    url: "/integrations",
    icon: RiPlugLine,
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
    title: "User Management",
    url: "/admin/users",
    icon: RiShieldUserLine,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar, setOpen } = useSidebar();
  const { data: session } = useSession();
  const isMeetingsActive = ["/meetings"].includes(pathname);

  const isCallsActive = ["/calls"].includes(pathname);

  const isEmailsActive = [
    "/emails",
    "/follow-ups",
  ].includes(pathname);

  const handleMeetingsClick = () => {
    if (state === "collapsed") {
      setOpen(true);
    }
  };

  const handleCallsClick = () => {
    if (state === "collapsed") {
      setOpen(true);
    }
  };

  const handleEmailsClick = () => {
    if (state === "collapsed") {
      setOpen(true);
    }
  };

  const isAdmin = session?.user?.role === "admin";

  return (
    <Sidebar collapsible="icon" className="border-r border-gray-200">
      <SidebarHeader
        className={cn("border-b border-gray-100 p-6", {
          "p-4": state === "collapsed",
        })}
      >
        <div
          className="flex cursor-pointer items-center space-x-3"
          onClick={() => {
            // router.replace("/");
            toggleSidebar();
          }}
          role="button"
          tabIndex={0}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg">
            <Image src="/logo.svg" alt="CertainOS" width={32} height={32} />
          </div>
          {state === "expanded" && (
            <div className="group-data-[collapsible=icon]:hidden">
              <Image
                src="/logo_text.png"
                alt="CertainOS"
                width={100}
                height={32}
              />
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent
        className={cn("px-3 py-4", {
          "px-4": state === "collapsed",
        })}
      >
        <SidebarMenu className="gap-0.5">
          {mainNavItems.filter(item => !item.hidden).map((item) => {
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
                          <item.icon className="h-4 w-4" />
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

          {/* Meetings Collapsible */}
          <Collapsible
            defaultOpen={isMeetingsActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                      onClick={handleMeetingsClick}
                    >
                      <RiVideoLine className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>Meetings</span>
                      <RiArrowDownSLine className="ml-auto h-4 w-4 text-gray-400 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                </TooltipTrigger>
                {state === "collapsed" && (
                  <TooltipContent side="right">
                    <p>Meetings</p>
                  </TooltipContent>
                )}
              </Tooltip>
              <CollapsibleContent>
                <SidebarMenuSub className="mt-1 ml-7 gap-0.5">
                  {meetingsItems.map((item) => {
                    const isRestricted = item.adminOnly && !isAdmin;
                    return (
                      <SidebarMenuSubItem key={item.title}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <SidebarMenuSubButton
                              asChild={!isRestricted}
                              isActive={pathname === item.url}
                              className={cn(
                                "h-8 text-sm font-medium text-gray-500",
                                isRestricted && "cursor-not-allowed opacity-50"
                              )}
                              aria-disabled={isRestricted}
                            >
                              {isRestricted ? (
                                <>
                                  <RiLockLine className="h-4 w-4" />
                                  <span>{item.title}</span>
                                </>
                              ) : (
                                <Link href={item.url}>
                                  <span>{item.title}</span>
                                </Link>
                              )}
                            </SidebarMenuSubButton>
                          </TooltipTrigger>
                          {state === "collapsed" && isRestricted && (
                            <TooltipContent side="right">
                              <p>Coming Soon</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>

          {/* Calls Collapsible */}
          <Collapsible
            defaultOpen={isCallsActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                      onClick={handleCallsClick}
                    >
                      <RiPhoneLine className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>Calls</span>
                      <RiArrowDownSLine className="ml-auto h-4 w-4 text-gray-400 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                </TooltipTrigger>
                {state === "collapsed" && (
                  <TooltipContent side="right">
                    <p>Calls</p>
                  </TooltipContent>
                )}
              </Tooltip>
              <CollapsibleContent>
                <SidebarMenuSub className="mt-1 ml-7 gap-0.5">
                  {callsItems.map((item) => {
                    const isRestricted = item.adminOnly && !isAdmin;
                    return (
                      <SidebarMenuSubItem key={item.title}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <SidebarMenuSubButton
                              asChild={!isRestricted}
                              isActive={pathname === item.url}
                              className={cn(
                                "h-8 text-sm font-medium text-gray-500",
                                isRestricted && "cursor-not-allowed opacity-50"
                              )}
                              aria-disabled={isRestricted}
                            >
                              {isRestricted ? (
                                <>
                                  <RiLockLine className="h-4 w-4" />
                                  <span>{item.title}</span>
                                </>
                              ) : (
                                <Link href={item.url}>
                                  <span>{item.title}</span>
                                </Link>
                              )}
                            </SidebarMenuSubButton>
                          </TooltipTrigger>
                          {state === "collapsed" && isRestricted && (
                            <TooltipContent side="right">
                              <p>Coming Soon</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>

          {/* Emails Collapsible */}
          <Collapsible
            defaultOpen={isEmailsActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                      onClick={handleEmailsClick}
                    >
                      <RiMailLine className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>Emails</span>
                      <RiArrowDownSLine className="ml-auto h-4 w-4 text-gray-400 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                </TooltipTrigger>
                {state === "collapsed" && (
                  <TooltipContent side="right">
                    <p>Emails</p>
                  </TooltipContent>
                )}
              </Tooltip>
              <CollapsibleContent>
                <SidebarMenuSub className="mt-1 ml-7 gap-0.5">
                  {emailsItems.map((item) => {
                    const isRestricted = item.adminOnly && !isAdmin;
                    return (
                      <SidebarMenuSubItem key={item.title}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <SidebarMenuSubButton
                              asChild={!isRestricted}
                              isActive={pathname === item.url}
                              className={cn(
                                "h-8 text-sm font-medium text-gray-500",
                                isRestricted && "cursor-not-allowed opacity-50"
                              )}
                              aria-disabled={isRestricted}
                            >
                              {isRestricted ? (
                                <>
                                  <RiLockLine className="h-4 w-4" />
                                  <span>{item.title}</span>
                                </>
                              ) : (
                                <Link href={item.url}>
                                  <span>{item.title}</span>
                                </Link>
                              )}
                            </SidebarMenuSubButton>
                          </TooltipTrigger>
                          {state === "collapsed" && isRestricted && (
                            <TooltipContent side="right">
                              <p>Coming Soon</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>

          {additionalNavItems.filter(item => !item.hidden).map((item) => {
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
              {settingsItems.filter(item => !item.hidden).map((item) => {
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
        <UserMenu collapsed={state === "collapsed"} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
