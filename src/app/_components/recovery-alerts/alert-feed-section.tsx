"use client";

import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { CustomCard } from "~/components/CustomCard";

interface Alert {
  id: string;
  priority: "high" | "medium";
  title: string;
  description: string;
  timestamp: string;
  actions: {
    primary: string;
    secondary?: string;
  };
}

const alerts: Alert[] = [
  {
    id: "1",
    priority: "high",
    title: "£42,000 opp at risk",
    description: "Acme Corp - no activity for 14 days | Rep: Sarah Johnson",
    timestamp: "14 days ago",
    actions: {
      primary: "Send Reminder",
      secondary: "Escalate",
    },
  },
  {
    id: "2",
    priority: "medium",
    title: "Meeting no-show risk",
    description: "TechFlow meeting tomorrow - no confirmation | Rep: Mike Chen",
    timestamp: "2h ago",
    actions: {
      primary: "Send Confirmation",
      secondary: "Call Prospect",
    },
  },
  {
    id: "3",
    priority: "high",
    title: "Critical follow-up overdue",
    description:
      "DataCorp proposal - promised follow-up is 5 days overdue | Rep: Alex Rivera",
    timestamp: "5 days ago",
    actions: {
      primary: "Send Follow-up",
      secondary: "View Details",
    },
  },
  {
    id: "4",
    priority: "high",
    title: "Duplicate opportunity detected",
    description:
      "GlobalTech £85k deal exists twice - potential double counting | Rep: Emma Wilson",
    timestamp: "1 day ago",
    actions: {
      primary: "Merge Records",
      secondary: "Review",
    },
  },
  {
    id: "5",
    priority: "medium",
    title: "Stalled in Discovery",
    description:
      "InnovateCorp £32k deal - no progress for 21 days | Rep: David Park",
    timestamp: "3 days ago",
    actions: {
      primary: "Re-engage",
      secondary: "Close Lost",
    },
  },
  {
    id: "6",
    priority: "medium",
    title: "Missing contact info",
    description:
      "CloudSys opportunity - no decision maker contact | Rep: Lisa Martinez",
    timestamp: "6h ago",
    actions: {
      primary: "Update Contact",
      secondary: "Research",
    },
  },
];

type FilterType = "all" | "high" | "medium";

export function AlertFeedSection() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const filteredAlerts =
    activeFilter === "all"
      ? alerts
      : alerts.filter((alert) => alert.priority === activeFilter);

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Alert Feed</h2>
        <div className="flex gap-2">
          <Button
            variant={activeFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("all")}
          >
            All
          </Button>
          <Button
            variant={activeFilter === "high" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("high")}
          >
            High
          </Button>
          <Button
            variant={activeFilter === "medium" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("medium")}
          >
            Medium
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <CustomCard key={alert.id} className="p-4">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Badge
                  className={`px-2 py-1 text-xs font-semibold uppercase ${
                    alert.priority === "high"
                      ? "border-transparent bg-red-50 text-red-700"
                      : "border-transparent bg-amber-50 text-amber-700"
                  }`}
                >
                  {alert.priority}
                </Badge>
                <h3 className="font-semibold text-gray-900">{alert.title}</h3>
              </div>
              <span className="text-xs text-gray-400">{alert.timestamp}</span>
            </div>

            <p className="mb-4 text-sm text-gray-600">{alert.description}</p>

            <div className="flex gap-2">
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                {alert.actions.primary}
              </Button>
              {alert.actions.secondary && (
                <Button size="sm" variant="outline">
                  {alert.actions.secondary}
                </Button>
              )}
            </div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

