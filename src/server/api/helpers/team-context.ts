import { eq, inArray } from "drizzle-orm";
import { db } from "~/server/db";
import { teamMember, team } from "~/server/db/schema";


/**
 * Get all team IDs that a user manages
 */
export async function getManagedTeamIds(userId: string): Promise<string[]> {
  const dbTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, userId))
  return dbTeams.map(t => t.id);
}

/**
 * Get all team IDs that a user belongs to
 */
export async function getUserTeamIds(userId: string): Promise<string[]> {
  const memberships = await db
    .select({ teamId: teamMember.teamId })
    .from(teamMember)
    .where(eq(teamMember.userId, userId));

  return memberships.map(m => m.teamId);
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
export async function isManager(userId: string): Promise<boolean> {
  const managedTeams = await db
    .select({ id: team.id })
    .from(team)
    .where(eq(team.managerId, userId));
  return managedTeams.length > 0;
}

/**
 * Check if the current user is a manager of the specified user
 */
export async function isManagerOf(managerId: string, userId: string): Promise<boolean> {
  const managedIds = await getManagedTeamMemberIds(managerId);
  return managedIds.includes(userId);
}

/**
 * Get team membership details for a user including role
 */
export async function getUserTeamMemberships(userId: string) {
  return await db
    .select({
      teamId: teamMember.teamId,
      role: teamMember.role,
      teamName: team.name,
    })
    .from(teamMember)
    .leftJoin(team, eq(teamMember.teamId, team.id))
    .where(eq(teamMember.userId, userId));
}

