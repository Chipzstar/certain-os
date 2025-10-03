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
  RiBox3Line,
  RiArrowDownSLine,
} from "@remixicon/react";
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
  const {
    state,
  } = useSidebar();
  const isInsightsActive = ["/meetings", "/calls", "/analytics"].includes(
    pathname,
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-gray-200">
      <SidebarHeader className="border-b border-gray-100 p-6">
        <div className="flex items-center space-x-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <RiBox3Line className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 group-data-[collapsible=icon]:hidden">
            CertainOS
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    className="text-sm font-medium text-gray-600"
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              {/* Insights Collapsible */}
              <Collapsible
                defaultOpen={isInsightsActive}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton className="px-3 py-2.5 text-sm font-medium text-gray-600">
                      <RiPieChartLine className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>Insights</span>
                      <RiArrowDownSLine className="ml-auto h-4 w-4 text-gray-400 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub className="mt-1 ml-7 space-y-0.5">
                      {insightsItems.map((item) => (
                        <SidebarMenuSubItem key={item.title}>
                          <SidebarMenuSubButton
                            asChild
                            isActive={pathname === item.url}
                            className="px-3 py-2 text-sm font-medium text-gray-500"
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
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    className="px-3 py-2.5 text-sm font-medium text-gray-600"
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Settings Section */}
        <SidebarGroup className="mt-8">
          <SidebarGroupLabel className="px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Settings
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    className="px-3 py-2.5 text-sm font-medium text-gray-600"
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-gray-100 p-3">
        <div className="flex cursor-pointer items-center space-x-3 rounded-md p-2.5 hover:bg-gray-50">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg"
              alt="Profile"
              className={cn("h-8 w-8 rounded-full", {
                'h-6 w-6': state === 'collapsed',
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
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
