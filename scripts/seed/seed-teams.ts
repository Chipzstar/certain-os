/**
 * Team seeding functions
 */

import { eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Helper function to find or create team
export async function findOrCreateTeam(db: DB, BDM_ID: string, options: SeedOptions): Promise<string> {
  let teamId: string;

  if (shouldSeedTable("teams", options)) {
    console.log("\n📋 Finding or creating test team...");

    // Check if team already exists
    const existingTeam = await db
      .select()
      .from(schema.team)
      .where(eq(schema.team.managerId, BDM_ID))
      .limit(1);

    if (existingTeam[0] && !options.force) {
      teamId = existingTeam[0].id;
      console.log(`✅ Using existing team: ${teamId} (${existingTeam[0].name})`);
    } else {
      if (options.force && existingTeam[0]) {
        // Delete existing team and related data
        console.log("🗑️  Force mode: Deleting existing team data...");
        await db.delete(schema.team).where(eq(schema.team.managerId, BDM_ID));
      }

      teamId = generateUUID();
      await db.insert(schema.team).values({
        id: teamId,
        name: "Test Sales Team",
        managerId: BDM_ID,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      console.log(`✅ Created new team: ${teamId}`);
    }
  } else {
    // If not seeding teams, find existing team
    const existingTeam = await db
      .select()
      .from(schema.team)
      .where(eq(schema.team.managerId, BDM_ID))
      .limit(1);

    if (existingTeam.length === 0) {
      console.log("⚠️  No team found for BDM. Please seed teams first or run without --tables filter.");
      throw new Error("No team found");
    }

    teamId = existingTeam[0]!.id;
    console.log(`\n📋 Using existing team: ${teamId}`);
  }

  return teamId;
}

