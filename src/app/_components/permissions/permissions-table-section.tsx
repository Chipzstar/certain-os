"use client";

import { useState } from "react";
import {
  RiCheckLine,
  RiCloseLine,
  RiArrowDownSLine,
} from "@remixicon/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

interface Role {
  id: string;
  name: string;
  userCount: number;
  pipelineData: "view-only" | "full-control";
  editCRM: boolean;
  aiActions: boolean;
  workflows: boolean;
  coaching: boolean;
  integrations: boolean;
}

const roles: Role[] = [
  {
    id: "1",
    name: "SDR",
    userCount: 23,
    pipelineData: "view-only",
    editCRM: false,
    aiActions: true,
    workflows: false,
    coaching: false,
    integrations: false,
  },
  {
    id: "2",
    name: "BDM/Manager",
    userCount: 18,
    pipelineData: "full-control",
    editCRM: true,
    aiActions: true,
    workflows: true,
    coaching: true,
    integrations: true,
  },
  {
    id: "3",
    name: "RevOps",
    userCount: 8,
    pipelineData: "full-control",
    editCRM: true,
    aiActions: true,
    workflows: true,
    coaching: true,
    integrations: true,
  },
  {
    id: "4",
    name: "Admin",
    userCount: 4,
    pipelineData: "full-control",
    editCRM: true,
    aiActions: true,
    workflows: true,
    coaching: true,
    integrations: true,
  },
];

function CheckIcon() {
  return (
    <div className="flex justify-center">
      <RiCheckLine className="h-5 w-5 text-emerald-500" />
    </div>
  );
}

function CrossIcon() {
  return (
    <div className="flex justify-center">
      <RiCloseLine className="h-5 w-5 text-gray-300" />
    </div>
  );
}

export function PermissionsTableSection() {
  const [selectedRoles, setSelectedRoles] = useState<Record<string, string>>({
    "1": "view-only",
    "2": "full-control",
    "3": "full-control",
    "4": "full-control",
  });

  function handlePipelineDataChange(roleId: string, value: string) {
    setSelectedRoles((prev) => ({
      ...prev,
      [roleId]: value,
    }));
  }

  return (
    <div className="mb-8 rounded-lg border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Role
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Pipeline Data
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                Edit CRM
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                AI Actions
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                Workflows
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                Coaching
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                Integrations
              </th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr
                key={role.id}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{role.name}</div>
                    <div className="text-sm text-gray-500">
                      ({role.userCount} users)
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Select
                    value={selectedRoles[role.id]}
                    onValueChange={(value) =>
                      handlePipelineDataChange(role.id, value)
                    }
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view-only">View Only</SelectItem>
                      <SelectItem value="full-control">Full Control</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-6 py-4">
                  {role.editCRM ? <CheckIcon /> : <CrossIcon />}
                </td>
                <td className="px-6 py-4">
                  {role.aiActions ? <CheckIcon /> : <CrossIcon />}
                </td>
                <td className="px-6 py-4">
                  {role.workflows ? <CheckIcon /> : <CrossIcon />}
                </td>
                <td className="px-6 py-4">
                  {role.coaching ? <CheckIcon /> : <CrossIcon />}
                </td>
                <td className="px-6 py-4">
                  {role.integrations ? <CheckIcon /> : <CrossIcon />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

