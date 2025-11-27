/**
 * Main orchestrator for touchpoint assignment seeding
 * 
 * This module coordinates all the steps:
 * 1. Fetch data from database
 * 2. Create prospect-account clusters
 * 3. Assign touchpoints to prospects
 * 4. Update database with assignments
 * 5. Create touchpoint mappings
 * 6. Print statistics
 */

import type { DB } from "../db";
import { fetchAllData, validateData } from "./fetcher";
import { createProspectClusters, getClusteringStats } from "./clustering";
import { assignTouchpointsToProspects } from "./assignment";
import { updateTouchpoints, createTouchpointMappings } from "./database";
import { printStatistics } from "./statistics";
import type { TouchpointAssignment } from "./types";

export interface SeedOptions {
  force?: boolean;
  clusterRatio?: number;
  clusteringFactor?: number;
}

/**
 * Main seed function for touchpoint assignments
 */
export async function seedTouchpointAssignments(
  db: DB,
  options: SeedOptions = {}
): Promise<void> {
  console.log("\n" + "=".repeat(60));
  console.log("TOUCHPOINT ASSIGNMENT SEED");
  console.log("=".repeat(60));

  try {
    // Step 1: Fetch data
    const data = await fetchAllData(db);

    // Step 2: Validate data
    if (!validateData(data)) {
      return;
    }

    // Step 3: Create prospect-account clusters
    console.log("\n🔗 Creating prospect-account clusters...");
    const { clusters, standaloneProspects } = createProspectClusters(
      data.prospects,
      data.accounts,
      options.clusterRatio ?? 0.7
    );

    const clusterStats = getClusteringStats(clusters);
    console.log(`  - Clustered accounts: ${clusterStats.clusterCount}`);
    console.log(`  - Prospects in clusters: ${clusterStats.totalClustered}`);
    console.log(`  - Standalone prospects: ${standaloneProspects.length}`);

    // Step 4: Assign touchpoints
    console.log("\n🎯 Assigning touchpoints...");
    const assignments = await assignAllTouchpoints(
      data,
      clusters,
      options.clusteringFactor ?? 0.6
    );

    // Step 5: Update database
    console.log("\n💾 Updating database...");
    await updateTouchpoints(db, assignments);

    // Step 6: Create mappings
    console.log("\n🗺️  Creating touchpoint mappings...");
    await createTouchpointMappings(db, assignments, data.accounts);

    // Step 7: Print statistics
    await printStatistics(db);

    console.log("\n✅ Touchpoint assignment completed successfully!");
  } catch (error) {
    console.error("\n❌ Error during touchpoint assignment:", error);
    throw error;
  }
}

/**
 * Assign all touchpoints (calls, meetings, emails)
 */
async function assignAllTouchpoints(
  data: ReturnType<typeof fetchAllData> extends Promise<infer T> ? T : never,
  clusters: Map<string, string[]>,
  clusteringFactor: number
): Promise<TouchpointAssignment[]> {
  const allAssignments: TouchpointAssignment[] = [];

  // Assign calls
  if (data.calls.length > 0) {
    const callAssignments = assignTouchpointsToProspects(
      data.calls,
      data.prospects,
      clusters,
      clusteringFactor,
      "call"
    );
    allAssignments.push(...callAssignments);
    console.log(`  - Assigned ${callAssignments.length} calls`);
  }

  // Assign meetings
  if (data.meetings.length > 0) {
    const meetingAssignments = assignTouchpointsToProspects(
      data.meetings,
      data.prospects,
      clusters,
      clusteringFactor,
      "meeting"
    );
    allAssignments.push(...meetingAssignments);
    console.log(`  - Assigned ${meetingAssignments.length} meetings`);
  }

  // Assign emails
  if (data.emails.length > 0) {
    const emailAssignments = assignTouchpointsToProspects(
      data.emails,
      data.prospects,
      clusters,
      clusteringFactor,
      "email"
    );
    allAssignments.push(...emailAssignments);
    console.log(`  - Assigned ${emailAssignments.length} email conversations`);
  }

  return allAssignments;
}





