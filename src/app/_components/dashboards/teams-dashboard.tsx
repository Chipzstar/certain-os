"use client";

import { TeamMembersTable, TeamsHeaderSection } from "../teams";

interface TeamMember {
  id: string;
  name: string;
  email: string | null;
  image: string | null;
}

interface TeamsDashboardProps {
  members: TeamMember[];
}

export function TeamsDashboard({ members }: TeamsDashboardProps) {
  const activeMembers = members.length; // All returned members are active
  const pendingInvites = 0; // TODO: Add pending invites when invite functionality is implemented

  async function handleInviteMember(email: string, role: string) {
    // TODO: Implement actual invite API call
    console.log("Inviting member:", email, role);
    // For now, just show a placeholder message
    alert("Invite functionality will be implemented soon!");
  }

  function handleRemoveMember(memberId: string) {
    // TODO: Implement actual remove API call
    console.log("Removing member:", memberId);
    alert("Remove functionality will be implemented soon!");
  }

  async function handleResendInvite(memberId: string) {
    // TODO: Implement actual resend API call
    console.log("Resending invite:", memberId);
    alert("Resend functionality will be implemented soon!");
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



