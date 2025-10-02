"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

interface HygieneIssue {
  id: string;
  status: "open" | "review" | "ghost" | "resolved";
  issue: string;
  type: string;
  owner: string;
  valueImpact: string;
  primaryAction: string;
  secondaryAction: string;
}

const hygieneIssuesData: HygieneIssue[] = [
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
  const [activeTab, setActiveTab] = useState<"all" | "missing" | "duplicates">("all");

  return (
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
              {hygieneIssuesData.map((issue) => (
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
                      {issue.status !== "resolved" && (
                        <>
                          <Button 
                            size="sm" 
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                          >
                            {issue.primaryAction}
                          </Button>
                          {issue.secondaryAction && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-gray-600 hover:text-gray-900"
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
  );
}

