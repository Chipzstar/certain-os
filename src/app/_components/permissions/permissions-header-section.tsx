"use client";

import { RiUserLine, RiTimeLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";

export function PermissionsHeaderSection() {
  return (
    <div className="mb-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        Roles & Permissions
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active Users Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Active Users
            </span>
            <RiUserLine className="h-5 w-5 text-gray-400" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">123</span>
            <span className="text-sm text-gray-500">4 roles</span>
          </div>
        </div>

        {/* Last Updated Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Last Updated
            </span>
            <RiTimeLine className="h-5 w-5 text-gray-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">2h</span>
            <span className="text-sm text-gray-500">ago</span>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-3">
            <span className="text-sm font-medium text-gray-600">
              Quick Actions
            </span>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700">
              Add Role
            </Button>
            <Button variant="outline" className="flex-1">
              Invite User
            </Button>
            <Button variant="outline" className="px-4">
              Export
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

