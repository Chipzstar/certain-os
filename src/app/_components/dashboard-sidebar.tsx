"use client";

import { useState } from "react";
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
  RiBox3Line,
} from "@remixicon/react";

export function DashboardSidebar() {
  const [insightsOpen, setInsightsOpen] = useState(false);
  const pathname = usePathname();
  return (
    <aside className="fixed top-0 left-0 flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-100 p-6">
        <div className="flex items-center space-x-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <RiBox3Line className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">CertainOS</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          <li>
            <Link
              href="/"
              className={`flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiHomeLine className="mr-3 h-4 w-4" />
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/forecasts"
              className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/forecasts"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiLineChartLine
                className={`mr-3 h-4 w-4 ${
                  pathname === "/forecasts"
                    ? "text-indigo-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              Forecasts
            </Link>
          </li>
          <li>
            <Link
              href="/pipeline-health"
              className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/pipeline-health"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiHeartPulseLine
                className={`mr-3 h-4 w-4 ${
                  pathname === "/pipeline-health"
                    ? "text-indigo-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              Pipeline Health
            </Link>
          </li>
          <li>
            <div>
              <span
                className="group flex cursor-pointer items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                onClick={() => setInsightsOpen(!insightsOpen)}
              >
                <div className="flex items-center">
                  <RiPieChartLine className="mr-3 h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                  Insights
                </div>
                <RiArrowDownSLine
                  className={`h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:text-gray-600 ${
                    insightsOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
              {insightsOpen && (
                <div className="mt-1 ml-7 space-y-0.5">
                  <Link
                    href="/meetings"
                    className={`flex cursor-pointer items-center rounded-md px-3 py-2 text-sm font-medium ${
                      pathname === "/meetings"
                        ? "bg-indigo-600/8 text-indigo-600"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                    }`}
                  >
                    Meetings
                  </Link>
                  <Link
                    href="/calls"
                    className={`flex cursor-pointer items-center rounded-md px-3 py-2 text-sm font-medium ${
                      pathname === "/calls"
                        ? "bg-indigo-600/8 text-indigo-600"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                    }`}
                  >
                    Calls
                  </Link>
                  <Link
                    href="/analytics"
                    className={`flex cursor-pointer items-center rounded-md px-3 py-2 text-sm font-medium ${
                      pathname === "/analytics"
                        ? "bg-indigo-600/8 text-indigo-600"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                    }`}
                  >
                    Analytics
                  </Link>
                </div>
              )}
            </div>
          </li>
          <li>
            <Link
              href="/recovery-alerts"
              className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/recovery-alerts"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiAlarmWarningLine
                className={`mr-3 h-4 w-4 ${
                  pathname === "/recovery-alerts"
                    ? "text-indigo-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              Recovery Alerts
            </Link>
          </li>
          <li>
            <Link
              href="/workflows"
              className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/workflows"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiFlowChart
                className={`mr-3 h-4 w-4 ${
                  pathname === "/workflows"
                    ? "text-indigo-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              Workflows
            </Link>
          </li>
          <li>
            <Link
              href="/crm-hygiene"
              className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                pathname === "/crm-hygiene"
                  ? "bg-indigo-600/8 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <RiBrush2Line
                className={`mr-3 h-4 w-4 ${
                  pathname === "/crm-hygiene"
                    ? "text-indigo-600"
                    : "text-gray-400 group-hover:text-gray-600"
                }`}
              />
              CRM Hygiene
            </Link>
          </li>
        </ul>

        <div className="mt-8">
          <h3 className="mb-3 px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Settings
          </h3>
          <ul className="space-y-0.5">
            <li>
              <Link
                href="/agents"
                className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                  pathname === "/agents"
                    ? "bg-indigo-600/8 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <RiRobotLine
                  className={`mr-3 h-4 w-4 ${
                    pathname === "/agents"
                      ? "text-indigo-600"
                      : "text-gray-400 group-hover:text-gray-600"
                  }`}
                />
                AI Agents
              </Link>
            </li>
            <li>
              <Link
                href="/integrations"
                className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                  pathname === "/integrations"
                    ? "bg-indigo-600/8 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <RiPlugLine
                  className={`mr-3 h-4 w-4 ${
                    pathname === "/integrations"
                      ? "text-indigo-600"
                      : "text-gray-400 group-hover:text-gray-600"
                  }`}
                />
                Integrations
              </Link>
            </li>
            <li>
              <Link
                href="/permissions"
                className={`group flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium ${
                  pathname === "/permissions"
                    ? "bg-indigo-600/8 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <RiShieldLine
                  className={`mr-3 h-4 w-4 ${
                    pathname === "/permissions"
                      ? "text-indigo-600"
                      : "text-gray-400 group-hover:text-gray-600"
                  }`}
                />
                Permissions
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      <div className="border-t border-gray-100 p-3">
        <div className="flex cursor-pointer items-center space-x-3 rounded-md p-2.5 hover:bg-gray-50">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg"
              alt="Profile"
              className="h-8 w-8 rounded-full"
            />
            <div className="absolute right-0 bottom-0 h-2 w-2 rounded-full border border-white bg-green-500"></div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-gray-900">
              John Smith
            </div>
            <div className="truncate text-xs text-gray-500">
              john@company.com
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
