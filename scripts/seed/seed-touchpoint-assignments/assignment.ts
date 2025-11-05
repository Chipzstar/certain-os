/**
 * Touchpoint assignment logic with hot prospect distribution
 */

import type { TouchpointAssignment, ProspectData, TouchpointData } from "./types";

/**
 * Assign touchpoints to prospects with realistic clustering
 * Some prospects (20%) will be "hot" and have multiple touchpoints
 * 
 * @param touchpoints - List of touchpoints to assign
 * @param prospects - List of all prospects
 * @param clusters - Map of accountId to prospect IDs
 * @param clusteringFactor - Proportion of touchpoints to assign to hot prospects (default: 0.6 = 60%)
 * @param touchpointType - Type of touchpoint being assigned
 * @returns Array of assignments
 */
export function assignTouchpointsToProspects(
  touchpoints: TouchpointData[],
  prospects: ProspectData[],
  clusters: Map<string, string[]>,
  clusteringFactor = 0.6,
  touchpointType: "call" | "meeting" | "email"
): TouchpointAssignment[] {
  const assignments: TouchpointAssignment[] = [];

  // Create "hot" prospects (20% of prospects get 60% of touchpoints)
  const numHotProspects = Math.max(1, Math.floor(prospects.length * 0.2));
  const hotProspects = prospects
    .sort(() => Math.random() - 0.5)
    .slice(0, numHotProspects);
  
  const regularProspects = prospects.filter(
    (p) => !hotProspects.find((hp) => hp.id === p.id)
  );

  const numHotTouchpoints = Math.floor(touchpoints.length * clusteringFactor);

  // Assign hot touchpoints to hot prospects
  for (let i = 0; i < numHotTouchpoints && i < touchpoints.length; i++) {
    const touchpoint = touchpoints[i]!;
    const prospect = hotProspects[i % hotProspects.length]!;

    const accountId = resolveAccountId(prospect, clusters);

    assignments.push({
      touchpointId: touchpoint.id,
      touchpointType,
      accountId,
      prospectId: prospect.id,
      teamId: touchpoint.teamId,
      prospectEmail: prospect.email,
    });
  }

  // Assign remaining touchpoints randomly
  const remainingTouchpoints = touchpoints.slice(numHotTouchpoints);
  for (const touchpoint of remainingTouchpoints) {
    const prospect =
      regularProspects[Math.floor(Math.random() * regularProspects.length)]!;

    const accountId = resolveAccountId(prospect, clusters);

    assignments.push({
      touchpointId: touchpoint.id,
      touchpointType,
      accountId,
      prospectId: prospect.id,
      teamId: touchpoint.teamId,
      prospectEmail: prospect.email,
    });
  }

  return assignments;
}

/**
 * Resolve account ID for a prospect
 * Checks prospect's accountId first, then searches clusters
 */
function resolveAccountId(
  prospect: ProspectData,
  clusters: Map<string, string[]>
): string | null {
  // Use prospect's existing accountId if available
  if (prospect.accountId) {
    return prospect.accountId;
  }

  // Check if prospect is in a cluster
  for (const [accId, prospectIds] of clusters.entries()) {
    if (prospectIds.includes(prospect.id)) {
      return accId;
    }
  }

  return null;
}

/**
 * Group assignments by touchpoint type
 */
export function groupAssignmentsByType(assignments: TouchpointAssignment[]): {
  calls: TouchpointAssignment[];
  meetings: TouchpointAssignment[];
  emails: TouchpointAssignment[];
} {
  return {
    calls: assignments.filter((a) => a.touchpointType === "call"),
    meetings: assignments.filter((a) => a.touchpointType === "meeting"),
    emails: assignments.filter((a) => a.touchpointType === "email"),
  };
}





