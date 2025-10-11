"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiHomeLine,
  RiLineChartLine,
  RiHeartPulseLine,
  RiPieChartLine,
  RiAlarmWarningLine,
  RiFlowChart,
  RiBrush2Line,
  RiRobotLine,
  RiPlugLine,
  RiShieldLine,
  RiArrowDownSLine,
  RiShieldUserLine,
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
  },
  {
    title: "Forecasts",
    url: "/forecasts",
    icon: RiLineChartLine,
  },
  {
    title: "Pipeline Health",
    url: "/pipeline-health",
    icon: RiHeartPulseLine,
  },
];

const insightsItems = [
  { title: "Meetings", url: "/meetings" },
  { title: "Calls", url: "/calls" },
  { title: "Analytics", url: "/analytics" },
  { title: "Revenue", url: "/revenue" },
];

const additionalNavItems = [
  {
    title: "Recovery Alerts",
    url: "/recovery-alerts",
    icon: RiAlarmWarningLine,
  },
  {
    title: "Workflows",
    url: "/workflows",
    icon: RiFlowChart,
  },
  {
    title: "CRM Hygiene",
    url: "/crm-hygiene",
    icon: RiBrush2Line,
  },
];

const settingsItems = [
  {
    title: "AI Agents",
    url: "/agents",
    icon: RiRobotLine,
  },
  {
    title: "Integrations",
    url: "/integrations",
    icon: RiPlugLine,
  },
  {
    title: "Permissions",
    url: "/permissions",
    icon: RiShieldLine,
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
  const isInsightsActive = ["/meetings", "/calls", "/analytics", "/revenue"].includes(
    pathname,
  );
  
  const handleInsightsClick = () => {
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
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => {
          // router.replace("/");
          toggleSidebar();
        }} role="button" tabIndex={0}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg">
            <Image src="/logo.svg" alt="CertainOS" width={32} height={32} />
          </div>
          {state === "expanded" && (
            <div className="group-data-[collapsible=icon]:hidden">
              <Image src="/logo_text.png" alt="CertainOS" width={100} height={32} />
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className={cn("px-3 py-4", {
        "px-4": state === "collapsed",
      })}>
          <SidebarMenu className="gap-0.5">
            {mainNavItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <Tooltip disableHoverableContent={state === "expanded"}>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url}
                      className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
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

          {/* Insights Collapsible */}
          <Collapsible
            // open={state === "expanded" && isInsightsActive}
            defaultOpen={isInsightsActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      className="h-10 gap-x-3 text-sm font-medium text-gray-600"
                      onClick={handleInsightsClick}
                    >
                      <RiPieChartLine className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>Insights</span>
                      <RiArrowDownSLine className="ml-auto h-4 w-4 text-gray-400 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                </TooltipTrigger>
                {state === "collapsed" && (
                  <TooltipContent side="right">
                    <p>Insights</p>
                  </TooltipContent>
                )}
              </Tooltip>
              <CollapsibleContent>
                <SidebarMenuSub className="mt-1 ml-7 gap-0.5">
                  {insightsItems.map((item) => (
                    <SidebarMenuSubItem key={item.title}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={pathname === item.url}
                        className="h-8 text-sm font-medium text-gray-500"
                      >
                        <Link href={item.url}>
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>

          {additionalNavItems.map((item) => (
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

        {/* Settings Section */}
        <SidebarGroup className="mt-3">
          <SidebarGroupLabel className="mb-1 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Settings
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {settingsItems.map((item) => (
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
