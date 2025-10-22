import { eq, inArray, and } from "drizzle-orm";
import { db } from "~/server/db";
import { teamMember, team } from "~/server/db/schema";

/**
 * Get team information for a user, including whether they are a manager.
 * Handles both team managers (who appear in team.managerId) and team members.
 */
export async function getUserTeamInfo(userId: string): Promise<{ teamId: string; isManager: boolean } | null> {
  // First check if user is a team manager
  const managedTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, userId))
    .limit(1);

  if (managedTeams.length > 0) {
    const team = managedTeams[0];
    if (team) {
      return {
        teamId: team.id,
        isManager: true,
      };
    }
  }

  // If not a manager, check if they're a team member
  const teamMemberships = await db
    .select({ teamId: team.id })
    .from(team)
    .innerJoin(teamMember, eq(team.id, teamMember.teamId))
    .where(eq(teamMember.userId, userId))
    .limit(1);

  if (teamMemberships.length > 0) {
    const membership = teamMemberships[0];
    if (membership) {
      return {
        teamId: membership.teamId,
        isManager: false,
      };
    }
  }

  return null;
}

/**
 * Get all team IDs that a user manages
 */
export async function getManagedTeamIds(userId: string): Promise<string[]> {
  const dbTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, userId));
  return dbTeams.map(t => t.id);
}

/**
 * Get all team IDs that a user belongs to (both as manager and member)
 */
export async function getUserTeamIds(userId: string): Promise<string[]> {
  // Get teams they manage
  const managedTeams = await getManagedTeamIds(userId);
  
  // Get teams they're members of
  const memberTeams = await db
    .select({ teamId: teamMember.teamId })
    .from(teamMember)
    .where(eq(teamMember.userId, userId));

  const memberTeamIds = memberTeams.map(m => m.teamId);
  
  // Combine and deduplicate
  return [...new Set([...managedTeams, ...memberTeamIds])];
}

/**
 * Get all team member user IDs for teams managed by the given user
 */
export async function getManagedTeamMemberIds(managerId: string): Promise<string[]> {
  const teams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, managerId));

  const teamIds = teams.map(t => t.id);

  if (teamIds.length === 0) return [];

  const members = await db
    .select({ userId: teamMember.userId })
    .from(teamMember)
    .where(inArray(teamMember.teamId, teamIds));

  return members.map(m => m.userId);
}

/**
 * Check if the current user is a manager
 * 
 * @param userId - The ID of the user to check
 * @returns True if the user is a manager, false otherwise
 */
export async function checkIfManager(userId: string): Promise<boolean> {
  const managedTeams = await getManagedTeamIds(userId);
  return managedTeams.length > 0;
}

/**
 * Check if the current user is a manager of the specified user
 * This correctly handles the case where managers are not in teamMember table
 */
export async function isManagerOf(managerId: string, userId: string): Promise<boolean> {
  // Get teams managed by the manager
  const managedTeamIds = await getManagedTeamIds(managerId);
  
  if (managedTeamIds.length === 0) return false;
  
  // Check if the user is a member of any of those teams
  const memberships = await db
    .select({ teamId: teamMember.teamId })
    .from(teamMember)
    .where(
      and(
        eq(teamMember.userId, userId),
        inArray(teamMember.teamId, managedTeamIds)
      )
    )
    .limit(1);
    
  return memberships.length > 0;
}

