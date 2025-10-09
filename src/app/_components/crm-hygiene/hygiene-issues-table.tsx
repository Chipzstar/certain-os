"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { HygieneActionDialog } from "./hygiene-action-dialog";

interface HygieneIssue {
  id: string;
  status: "open" | "review" | "ghost" | "resolved" | "archived";
  issue: string;
  type: string;
  owner: string;
  valueImpact: string;
  primaryAction: string;
  secondaryAction: string;
}

const initialHygieneIssuesData: HygieneIssue[] = [
  {
    id: "1",
    status: "open",
    issue: "Missing next step",
    type: "Opportunity",
    owner: "Sarah Johnson",
    valueImpact: "£45,000 at risk",
    primaryAction: "Fix",
    secondaryAction: "Assign",
  },
  {
    id: "2",
    status: "review",
    issue: "Duplicate entry",
    type: "Contact",
    owner: "Mike Chen",
    valueImpact: "No value impact",
    primaryAction: "Merge",
    secondaryAction: "Review",
  },
  {
    id: "3",
    status: "ghost",
    issue: "No activity 60+ days",
    type: "Opportunity",
    owner: "Alex Rivera",
    valueImpact: "£78,000 at risk",
    primaryAction: "Close",
    secondaryAction: "Escalate",
  },
  {
    id: "4",
    status: "open",
    issue: "Missing industry",
    type: "Account",
    owner: "Sarah Johnson",
    valueImpact: "No value impact",
    primaryAction: "Update",
    secondaryAction: "Ignore",
  },
  {
    id: "5",
    status: "resolved",
    issue: "Missing close date",
    type: "Opportunity",
    owner: "Mike Chen",
    valueImpact: "£32,000 recovered",
    primaryAction: "Complete",
    secondaryAction: "",
  },
  {
    id: "6",
    status: "archived",
    issue: "Missing phone number",
    type: "Contact",
    owner: "Emma Davis",
    valueImpact: "No value impact",
    primaryAction: "Update",
    secondaryAction: "Restore",
  },
  {
    id: "7",
    status: "archived",
    issue: "Old duplicate contact",
    type: "Contact",
    owner: "John Smith",
    valueImpact: "No value impact",
    primaryAction: "Merge",
    secondaryAction: "Restore",
  },
];

function getStatusBadge(status: string) {
  switch (status) {
    case "open":
      return <Badge className="bg-orange-100 text-orange-800 border-transparent">Open</Badge>;
    case "review":
      return <Badge className="bg-indigo-100 text-indigo-800 border-transparent">Review</Badge>;
    case "ghost":
      return <Badge className="bg-red-100 text-red-800 border-transparent">Ghost</Badge>;
    case "resolved":
      return <Badge className="bg-green-100 text-green-800 border-transparent">Resolved</Badge>;
    case "archived":
      return <Badge className="bg-gray-100 text-gray-800 border-transparent">Archived</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

function getValueImpactStyle(impact: string) {
  if (impact === "No value impact") return "text-gray-500";
  if (impact.includes("at risk")) return "text-red-600";
  if (impact.includes("recovered")) return "text-green-600";
  return "text-gray-900";
}

export function HygieneIssuesTable() {
  const [activeTab, setActiveTab] = useState<"all" | "missing" | "duplicates" | "archived">("all");
  const [issues, setIssues] = useState<HygieneIssue[]>(initialHygieneIssuesData);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<HygieneIssue | null>(null);
  const [selectedActionType, setSelectedActionType] = useState<"primary" | "secondary" | null>(null);

  const handleActionClick = (issue: HygieneIssue, actionType: "primary" | "secondary") => {
    setSelectedIssue(issue);
    setSelectedActionType(actionType);
    setDialogOpen(true);
  };

  const handleConfirm = () => {
    if (selectedIssue) {
      // Update issue status to resolved
      setIssues(issues.map(issue => 
        issue.id === selectedIssue.id 
          ? { ...issue, status: "resolved" as const }
          : issue
      ));
      setDialogOpen(false);
      setSelectedIssue(null);
      setSelectedActionType(null);
    }
  };

  const handleReject = () => {
    // Simply close the dialog without taking action
    setDialogOpen(false);
    setSelectedIssue(null);
    setSelectedActionType(null);
  };

  const handleArchive = () => {
    if (selectedIssue) {
      // Update issue status to archived
      setIssues(issues.map(issue => 
        issue.id === selectedIssue.id 
          ? { ...issue, status: "archived" as const }
          : issue
      ));
      setDialogOpen(false);
      setSelectedIssue(null);
      setSelectedActionType(null);
    }
  };

  const handleRestore = (issue: HygieneIssue) => {
    // Restore archived issue back to open
    setIssues(issues.map(i => 
      i.id === issue.id 
        ? { ...i, status: "open" as const }
        : i
    ));
  };

  // Filter issues based on active tab
  const filteredIssues = issues.filter(issue => {
    if (activeTab === "archived") {
      return issue.status === "archived";
    }
    if (activeTab === "all") {
      return issue.status !== "archived";
    }
    if (activeTab === "missing") {
      return issue.status !== "archived" && 
             (issue.issue.toLowerCase().includes("missing") || 
              issue.primaryAction === "Fix" || 
              issue.primaryAction === "Update");
    }
    if (activeTab === "duplicates") {
      return issue.status !== "archived" && 
             (issue.issue.toLowerCase().includes("duplicate") || 
              issue.primaryAction === "Merge");
    }
    return true;
  });

  return (
    <>
      <section className="mb-8">
        <CustomCard>
          <div className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Hygiene Issues</h2>
            
            <div className="flex space-x-2 border-b border-gray-200">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "all"
                    ? "border-b-2 border-indigo-600 text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                All Issues
              </button>
              <button
                onClick={() => setActiveTab("missing")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "missing"
                    ? "border-b-2 border-indigo-600 text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Missing Data
              </button>
              <button
                onClick={() => setActiveTab("duplicates")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "duplicates"
                    ? "border-b-2 border-indigo-600 text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Duplicates
              </button>
              <button
                onClick={() => setActiveTab("archived")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "archived"
                    ? "border-b-2 border-indigo-600 text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Archived
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Issue
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Type
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Owner
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Value Impact
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredIssues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-gray-50">
                    <td className="py-4">
                      {getStatusBadge(issue.status)}
                    </td>
                    <td className="py-4 font-medium text-gray-900">
                      {issue.issue}
                    </td>
                    <td className="py-4 text-gray-700">
                      {issue.type}
                    </td>
                    <td className="py-4 text-gray-700">
                      {issue.owner}
                    </td>
                    <td className={`py-4 font-medium ${getValueImpactStyle(issue.valueImpact)}`}>
                      {issue.valueImpact}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        {issue.status === "archived" && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleRestore(issue)}
                          >
                            Restore
                          </Button>
                        )}
                        {issue.status !== "resolved" && issue.status !== "archived" && (
                          <>
                            <Button 
                              size="sm" 
                              className="bg-indigo-600 text-white hover:bg-indigo-700"
                              onClick={() => handleActionClick(issue, "primary")}
                            >
                              {issue.primaryAction}
                            </Button>
                            {issue.secondaryAction && (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-gray-600 hover:text-gray-900"
                                onClick={() => handleActionClick(issue, "secondary")}
                              >
                                {issue.secondaryAction}
                              </Button>
                            )}
                          </>
                        )}
                        {issue.status === "resolved" && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            className="text-gray-400"
                            disabled
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CustomCard>
      </section>

      <HygieneActionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        issue={selectedIssue}
        actionType={selectedActionType}
        onConfirm={handleConfirm}
        onReject={handleReject}
        onArchive={handleArchive}
      />
    </>
  );
}

