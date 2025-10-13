"use client";

import { useState } from "react";
import { TeamMembersTable, TeamsHeaderSection } from "../teams";

// Mock data - replace with real data from your backend
const mockMembers = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    role: "BDR",
    status: "active" as const,
    joinedDate: "Jan 15, 2024",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@company.com",
    role: "BDR",
    status: "active" as const,
    joinedDate: "Feb 3, 2024",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@company.com",
    role: "SDR",
    status: "invited" as const,
    invitedDate: "Mar 20, 2024",
  },
];

export function TeamsDashboard() {
  const [members, setMembers] = useState(mockMembers);

  const activeMembers = members.filter((m) => m.status === "active").length;
  const pendingInvites = members.filter((m) => m.status === "invited").length;

  async function handleInviteMember(email: string, role: string) {
    // TODO: Implement actual invite API call
    console.log("Inviting member:", email, role);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Add mock invited member
    const newMember = {
      id: String(Date.now()),
      name: email.split("@")[0] ?? "New Member",
      email,
      role,
      status: "invited" as const,
      invitedDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    setMembers((prev) => [...prev, newMember]);
  }

  function handleRemoveMember(memberId: string) {
    // TODO: Implement actual remove API call
    console.log("Removing member:", memberId);

    if (
      confirm(
        "Are you sure you want to remove this member from your team?"
      )
    ) {
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
    }
  }

  async function handleResendInvite(memberId: string) {
    // TODO: Implement actual resend API call
    console.log("Resending invite:", memberId);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    alert("Invitation resent successfully!");
  }

  return (
    <main className="relative min-h-screen w-full p-8">
      <TeamsHeaderSection
        totalMembers={members.length}
        activeMembers={activeMembers}
        pendingInvites={pendingInvites}
        onInviteMember={handleInviteMember}
      />

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
        <p className="mt-1 text-sm text-gray-600">
          View and manage all your team members and pending invitations
        </p>
      </div>

      <TeamMembersTable
        members={members}
        onRemoveMember={handleRemoveMember}
        onResendInvite={handleResendInvite}
      />
    </main>
  );
}



