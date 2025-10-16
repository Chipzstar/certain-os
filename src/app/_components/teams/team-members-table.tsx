"use client";

import {
  RiCheckLine,
  RiRefreshLine,
  RiArrowRightUpLine,
  RiTimeLine,
} from "@remixicon/react";
import Image from "next/image";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";

interface TeamMember {
  id: string;
  name: string;
  email: string | null;
  image: string | null;
}

interface TeamMembersTableProps {
  members: TeamMember[];
  onRemoveMember?: (memberId: string) => void;
  onResendInvite?: (memberId: string) => void;
}

// Mock data for recent work and alerts - in real app this would come from API
const getMockMemberData = (index: number) => {
  const mockData = [
    {
      alerts: 1,
      recentWork: [
        {
          title: "Vendor Assessment Framework",
          description:
            "Developed a comprehensive framework for evaluating potential technology vendors, including criteria for technical capabilities, security compliance, integration requirements, and total cost of ownership.",
          timestamp: "3 hours ago",
        },
        {
          title: "Junior Consultant Mentoring Session",
          description:
            "Conducted a one-on-one mentoring session covering client communication best practices, analysis frameworks, and career development paths for junior team members.",
          timestamp: "Yesterday, 4:00 PM",
        },
      ],
      lastActivity: "3 hours ago",
      role: "Senior Consultant",
    },
    {
      alerts: 1,
      recentWork: [
        {
          title: "Checkout Page Feature Implementation",
          description:
            "Implemented new payment processing features including Apple Pay, Google Pay, and enhanced security measures for the checkout flow.",
          timestamp: "1 hour ago",
        },
        {
          title: "Checkout Feature Documentation Update",
          description:
            "Updated technical documentation and API specifications for the new checkout features, including integration guides for third-party developers.",
          timestamp: "2 hours ago",
        },
      ],
      lastActivity: "1 hour ago",
      role: "Lead Engineer",
    },
    {
      alerts: 2,
      recentWork: [
        {
          title: "Customer Cohort Analysis",
          description:
            "Analyzed customer behavior patterns and retention metrics across different user segments to identify growth opportunities and churn risks.",
          timestamp: "2 hours ago",
        },
        {
          title: "Competitive Landscape Assessment",
          description:
            "Conducted comprehensive analysis of competitor positioning, pricing strategies, and market share to inform product roadmap decisions.",
          timestamp: "4 hours ago",
        },
      ],
      lastActivity: "2 hours ago",
      role: "Senior Associate",
    },
    {
      alerts: 3,
      recentWork: [
        {
          title: "Production Deployment",
          description:
            "Successfully deployed the latest application version to production with zero downtime, including database migrations and configuration updates.",
          timestamp: "15 mins ago",
        },
        {
          title: "Critical Infrastructure Alert Resolution",
          description:
            "Resolved a critical database performance issue that was causing service degradation, implementing monitoring improvements to prevent future occurrences.",
          timestamp: "1 hour ago",
        },
      ],
      lastActivity: "15 mins ago",
      role: "DevOps Engineer",
    },
    {
      alerts: 1,
      recentWork: [
        {
          title: "User Interviews",
          description:
            "Conducted 12 user interviews to gather insights on product usability and feature requests, identifying key pain points and improvement opportunities.",
          timestamp: "1 hour ago",
        },
        {
          title: "Research Findings Update",
          description:
            "Compiled and presented user research findings to the product team, including recommendations for UX improvements and new feature priorities.",
          timestamp: "3 hours ago",
        },
      ],
      lastActivity: "1 hour ago",
      role: "UX Researcher",
    },
    {
      alerts: 2,
      recentWork: [
        {
          title: "Sprint Planning Session",
          description:
            "Facilitated sprint planning meeting with development team, prioritizing backlog items and establishing sprint goals and deliverables.",
          timestamp: "Active now",
        },
        {
          title: "Sprint Report Update",
          description:
            "Updated sprint progress dashboard and prepared status report for stakeholders, highlighting completed features and upcoming milestones.",
          timestamp: "30 mins ago",
        },
      ],
      lastActivity: "Active now",
      role: "Project Manager",
    },
  ];

  return (
    mockData[index] ?? {
      alerts: 0,
      recentWork: [],
      lastActivity: "No activity",
      role: "BDR",
    }
  );
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(index: number): string {
  const colors = [
    "bg-white text-gray-800 shadow-green-glow",
    "bg-white text-gray-800 shadow-blue-glow",
    "bg-white text-gray-800 shadow-purple-glow",
    "bg-white text-gray-800 shadow-yellow-glow",
    "bg-white text-gray-800 shadow-pink-glow",
    "bg-white text-gray-800 shadow-indigo-glow",
  ];

  const colorIndex = index % colors.length;
  console.log("Color index:", colorIndex);

  return colors[colorIndex] ?? colors[0]!;
}

export function TeamMembersTable({
  members,
  onRemoveMember: _onRemoveMember,
  onResendInvite: _onResendInvite,
}: TeamMembersTableProps) {
  const [detailView, setDetailView] = useState<string | null>(null);
  const [expandedWork, setExpandedWork] = useState<Set<string>>(new Set());

  function handleFlipCard(memberId: string) {
    // Placeholder for future flip functionality
    console.log("Flip card:", memberId);
  }

  function handleDetailsClick(memberId: string) {
    setDetailView(detailView === memberId ? null : memberId);
  }

  function handleWorkExpand(workId: string) {
    setExpandedWork((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(workId)) {
        newSet.delete(workId);
      } else {
        newSet.add(workId);
      }
      return newSet;
    });
  }

  if (members.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <div className="mx-auto max-w-md">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <RiCheckLine className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            No team members yet
          </h3>
          <p className="text-sm text-gray-600">
            Start by inviting your first BDR to get your team up and running!
          </p>
        </div>
      </div>
    );
  }

  // If detail view is active, show the detail layout
  if (detailView) {
    const memberIndex = members.findIndex((m) => m.id === detailView);
    const member = members[memberIndex];

    if (!member) return null;
    const memberData = getMockMemberData(memberIndex);

    return (
      <div className="space-y-6">
        {/* Back button */}
        <button
          onClick={() => setDetailView(null)}
          className="flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-gray-900"
        >
          <RiArrowRightUpLine className="h-4 w-4 rotate-180" />
          Back to team members
        </button>

        {/* Detail view content */}
        <div className="space-y-6">
          {/* Current Focus & Activity */}
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Current Focus & Activity
              </h2>
              <span className="text-sm text-gray-500">Week of 10/6/2025</span>
            </div>
            <p className="text-md leading-relaxed font-normal tracking-tight text-gray-700">
              {member.name} is currently leading a digital transformation
              project focused on modernizing our client engagement processes.
              She&apos;s working on vendor assessment frameworks, mentoring
              junior consultants, and supporting business development
              initiatives. Her technical expertise and leadership skills are
              driving significant improvements in our consulting methodology.
            </p>
          </div>

          {/* Recent Highlights */}
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Recent Highlights
            </h2>
            <div className="space-y-4">
              {memberData.recentWork.map((work, index) => {
                const workId = `${member.id}-${index}`;
                const isExpanded = expandedWork.has(workId);

                return (
                  <div
                    key={index}
                    className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0"
                  >
                    <button
                      onClick={() => handleWorkExpand(workId)}
                      className="-m-2 flex w-full items-center justify-between rounded p-2 text-left transition-colors hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">
                          {isExpanded ? "▼" : "▶"}
                        </span>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {work.title}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {work.timestamp}
                          </p>
                        </div>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 ml-6 pr-4">
                        <p className="text-md leading-relaxed font-normal tracking-tight text-gray-700">
                          {work.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {members.map((member, index) => {
        const memberData = getMockMemberData(index);

        return (
          <div
            key={member.id}
            className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
          >
            {/* Header Section - matches first image exactly */}
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold ${getAvatarColor(index)}`}
                >
                  {member.image ? (
                    <Image
                      src={member.image}
                      alt={member.name}
                      className="h-10 w-10 rounded-lg object-cover"
                      width={40}
                      height={40}
                    />
                  ) : (
                    getInitials(member.name)
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{member.name}</h3>
                  <p className="text-sm text-gray-600">{memberData.role}</p>
                </div>
              </div>

              {memberData.alerts > 0 && (
                <Badge
                  variant="outline"
                  className="cursor-pointer border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                >
                  {memberData.alerts} Alert{memberData.alerts > 1 ? "s" : ""}
                </Badge>
              )}
            </div>

            {/* Recent Work Section - matches first image exactly */}
            <div className="mb-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Recent Work
                </span>
                <button
                  onClick={() => handleFlipCard(member.id)}
                  className="cursor-pointer flex items-center gap-1 text-xs text-gray-400 transition-colors hover:text-gray-600"
                >
                  <RiRefreshLine className="h-3 w-3" />
                  Click to flip
                </button>
              </div>

              <ul className="space-y-1">
                {memberData.recentWork.map((work, index) => (
                  <li
                    key={index}
                    className="flex items-center text-sm text-gray-700 leading-loose"
                  >
                    <span className="mr-2 h-1.5 w-1.5 rounded-full bg-gray-400"></span>
                    {work.title}
                  </li>
                ))}
              </ul>
            </div>

            <Separator className="my-4" />

            {/* Footer Section - matches first image exactly */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <RiTimeLine className="h-3 w-3" />
                <span>{memberData.lastActivity}</span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDetailsClick(member.id)}
                className="h-8 border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 hover:bg-gray-100"
              >
                <RiArrowRightUpLine className="mr-1 h-3 w-3" />
                Details
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
