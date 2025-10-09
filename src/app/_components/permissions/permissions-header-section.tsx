"use client";

import { useState } from "react";
import { RiUserLine, RiTimeLine, RiDownloadLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import {
  AddRoleDialog,
  InviteUserDialog,
  AddTeamDialog,
} from "~/components/permissions-dialogs";

export function PermissionsHeaderSection() {
  const [addRoleOpen, setAddRoleOpen] = useState(false);
  const [inviteUserOpen, setInviteUserOpen] = useState(false);
  const [addTeamOpen, setAddTeamOpen] = useState(false);

  function handleExport() {
    console.log("Exporting permissions data...");
    // TODO: Implement export functionality
    // For now, we'll simulate a CSV export
    const csvData = [
      ["Name", "Email", "Role", "Team", "Last Active"],
      ["John Doe", "john@example.com", "Admin", "Team Alpha", "2 hours ago"],
      ["Jane Smith", "jane@example.com", "BDM", "Team Beta", "1 day ago"],
    ];
    
    const csvContent = csvData.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `permissions-export-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  return (
    <>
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
            <div className="mb-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">{4 + 18 + 107}</span>
              <span className="text-sm text-gray-500">total</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Admins</span>
                <span className="font-medium text-gray-900">4</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">BDMs</span>
                <span className="font-medium text-gray-900">18</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">SDRs</span>
                <span className="font-medium text-gray-900">107</span>
              </div>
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
            <div className="mb-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">2h</span>
              <span className="text-sm text-gray-500">ago</span>
            </div>
            <div className="space-y-2">
              <div className="text-sm">
                <span className="text-gray-600">By: </span>
                <span className="font-medium text-gray-900">Sarah Johnson</span>
              </div>
              <div className="text-sm">
                <span className="text-gray-600">Action: </span>
                <span className="text-gray-900">Role modified</span>
              </div>
              <button className="text-sm text-indigo-600 hover:text-indigo-700">
                View history →
              </button>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-lg border border-gray-200 bg-white p-6 flex flex-col space-y-8 justify-between">
            <div>
              <span className="text-sm font-medium text-gray-600">
                Quick Actions
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-2 grow">
              <Button
                onClick={() => setAddRoleOpen(true)}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Add Role
              </Button>
              <Button
                variant="outline"
                onClick={() => setInviteUserOpen(true)}
              >
                Invite User
              </Button>
              <Button
                variant="outline"
                onClick={() => setAddTeamOpen(true)}
              >
                Add Team
              </Button>
              <Button
                variant="outline"
                onClick={handleExport}
              >
                <RiDownloadLine className="mr-1 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AddRoleDialog open={addRoleOpen} onOpenChange={setAddRoleOpen} />
      <InviteUserDialog open={inviteUserOpen} onOpenChange={setInviteUserOpen} />
      <AddTeamDialog open={addTeamOpen} onOpenChange={setAddTeamOpen} />
    </>
  );
}

