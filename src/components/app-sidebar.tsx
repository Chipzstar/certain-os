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
} from "@remixicon/react";
import Image from "next/image";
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

export function AppSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar, setOpen } = useSidebar();
  const isInsightsActive = ["/meetings", "/calls", "/analytics", "/revenue"].includes(
    pathname,
  );
  
  const handleInsightsClick = () => {
    if (state === "collapsed") {
      setOpen(true);
    }
  };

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
      </SidebarContent>

      <SidebarFooter
        className={cn("border-t border-gray-100 p-3", {
          "p-2": state === "collapsed",
        })}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex cursor-pointer items-center space-x-3 rounded-md p-2.5 hover:bg-gray-50">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg"
                  alt="Profile"
                  className={cn("h-8 w-8 rounded-full", {
                    "h-6 w-6": state === "collapsed",
                  })}
                />
                <div className="absolute right-0 bottom-0 h-2 w-2 rounded-full border border-white bg-green-500"></div>
              </div>
              {state === "expanded" && (
                <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                  <div className="truncate text-sm font-medium text-gray-900">
                    John Smith
                  </div>
                  <div className="truncate text-xs text-gray-500">
                    john@company.com
                  </div>
                </div>
              )}
            </div>
          </TooltipTrigger>
          {state === "collapsed" && (
            <TooltipContent side="right">
              <p>John Smith</p>
            </TooltipContent>
          )}
        </Tooltip>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
