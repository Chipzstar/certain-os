"use client";

import { useState } from "react";
import {
  RiUserAddLine,
  RiUserSettingsLine,
  RiUserSharedLine,
  RiArrowDownSLine,
} from "@remixicon/react";
import { Collapsible, CollapsibleContent } from "~/components/ui/collapsible";
import { Button } from "~/components/ui/button";

interface AuditLogEntry {
  id: string;
  title: string;
  date: string;
  user: string;
  icon: "add" | "settings" | "shared";
  before: string;
  after: string;
  reason: string;
}

const auditLogs: AuditLogEntry[] = [
  {
    id: "1",
    title: "SDRs granted AI agent approval rights",
    date: "Jan 30, 2025",
    user: "Ola Smith",
    icon: "add",
    before: "No access to AI Actions",
    after: "Approve own AI actions",
    reason: "Improve workflow efficiency for SDR team",
  },
  {
    id: "2",
    title: "RevOps removed CRM hygiene access for SDRs",
    date: "Jan 29, 2025",
    user: "Mike Johnson",
    icon: "settings",
    before: "Full access to CRM Hygiene",
    after: "No access to CRM Hygiene",
    reason: "Restrict data modification to prevent errors",
  },
  {
    id: "3",
    title: "New BDM role created with coaching access",
    date: "Jan 28, 2025",
    user: "Sarah Wilson",
    icon: "shared",
    before: "Role did not exist",
    after: "Full control with coaching access",
    reason: "Enable managers to coach their teams effectively",
  },
];

function getIconComponent(iconType: "add" | "settings" | "shared") {
  switch (iconType) {
    case "add":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
          <RiUserAddLine className="h-5 w-5 text-indigo-600" />
        </div>
      );
    case "settings":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
          <RiUserSettingsLine className="h-5 w-5 text-amber-600" />
        </div>
      );
    case "shared":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
          <RiUserSharedLine className="h-5 w-5 text-emerald-600" />
        </div>
      );
  }
}

export function AuditLogSection() {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }

  function handleRollback(id: string) {
    console.log("Rolling back entry:", id);
    // TODO: Implement rollback logic
  }

  function handleExport(id: string) {
    console.log("Exporting entry:", id);
    // TODO: Implement export logic
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-gray-900">Audit Log</h2>
      <div className="space-y-2">
        {auditLogs.map((log) => {
          const isExpanded = expandedIds.has(log.id);
          return (
            <Collapsible key={log.id} open={isExpanded}>
              <div className="rounded-lg border border-gray-200 bg-white">
                <button
                  onClick={() => toggleExpanded(log.id)}
                  className="flex w-full items-center gap-4 p-4 text-left hover:bg-gray-50"
                >
                  {getIconComponent(log.icon)}
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{log.title}</div>
                    <div className="text-sm text-gray-500">
                      {log.date} • {log.user}
                    </div>
                  </div>
                  <RiArrowDownSLine
                    className={`h-5 w-5 text-gray-400 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <CollapsibleContent>
                  <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <span className="text-sm font-medium text-gray-600">
                          Before:
                        </span>
                        <span className="text-sm text-gray-500">
                          {log.before}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-sm font-medium text-gray-600">
                          After:
                        </span>
                        <span className="text-sm font-medium text-emerald-600">
                          {log.after}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-sm font-medium text-gray-600">
                          Reason:
                        </span>
                        <span className="text-sm text-gray-500">
                          {log.reason}
                        </span>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRollback(log.id)}
                          className="border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
                        >
                          Rollback
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport(log.id)}
                        >
                          Export Entry
                        </Button>
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}

