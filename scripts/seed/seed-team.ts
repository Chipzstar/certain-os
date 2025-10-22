/**
 * Team-related seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

const TEAM_SIZE = 6;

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

    if (existingTeam.length > 0 && !options.force) {
      teamId = existingTeam[0]!.id;
      console.log(`✅ Using existing team: ${teamId} (${existingTeam[0]!.name})`);
    } else {
      if (options.force && existingTeam.length > 0) {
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

// Helper function to find or add BDR team members
export async function findOrAddBDRs(db: DB, teamId: string, BDM_ID: string, options: SeedOptions): Promise<{ bdrIds: string[], bdrMap: Map<string, { name: string; email: string }> }> {
  console.log("\n👥 Finding or adding BDR team members...");

  // Check existing team members
  const existingMembers = await db
    .select({
      userId: schema.teamMember.userId,
      userName: schema.user.name,
      userEmail: schema.user.email,
    })
    .from(schema.teamMember)
    .leftJoin(schema.user, eq(schema.teamMember.userId, schema.user.id))
    .where(eq(schema.teamMember.teamId, teamId));

  const bdrIds: string[] = [];
  const bdrMap = new Map<string, { name: string; email: string }>();

  if (existingMembers.length > 0 && !options.force) {
    // Use existing team members
    for (const member of existingMembers) {
      bdrIds.push(member.userId);
      bdrMap.set(member.userId, {
        name: member.userName ?? "Unknown User",
        email: member.userEmail ?? "unknown@example.com"
      });
    }
    console.log(`✅ Using ${existingMembers.length} existing team members`);
  } else {
    if (options.force && existingMembers.length > 0) {
      console.log("🗑️  Force mode: Removing existing team members...");
      await db.delete(schema.teamMember).where(eq(schema.teamMember.teamId, teamId));
    }

    // Query existing users (excluding the BDM)
    const existingUsers = await db
      .select()
      .from(schema.user)
      .where(sql`${schema.user.id} != ${BDM_ID}`)
      .limit(10);

    if (existingUsers.length === 0) {
      console.log("⚠️  No existing users found (other than BDM). Please create some users first.");
      throw new Error("No existing users available to add as BDRs");
    }

    // Use up to 5 existing users as BDRs
    const usersToAdd = existingUsers.slice(0, Math.min(TEAM_SIZE, existingUsers.length));

    for (const user of usersToAdd) {
      bdrIds.push(user.id);
      bdrMap.set(user.id, { name: user.name, email: user.email });

      if (user.role === "admin") {
        console.log(`🔐 Skipping admin user: ${user.name} (${user.id})`);
        continue;
      }

      // Add to team
      await db.insert(schema.teamMember).values({
        id: generateUUID(),
        teamId,
        userId: user.id,
        role: "bdr",
        joinedAt: new Date(),
      });

      console.log(`✅ Added BDR to team: ${user.name} (${user.id})`);
    }
  }

  console.log(`📊 Total BDRs in team: ${bdrIds.length}`);
  return { bdrIds, bdrMap };
}

// Helper function to seed team invites
export async function seedTeamInvites(db: DB, teamId: string, BDM_ID: string, options: SeedOptions, thirtyDaysAgo: Date, now: Date): Promise<void> {
  if (!shouldSeedTable("teamInvites", options)) return;

  console.log("\n📨 Seeding team invites...");

  // Check existing team invites
  const existingInvites = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.teamInvite)
    .where(eq(schema.teamInvite.teamId, teamId));

  const inviteCount = existingInvites[0]?.count ?? 0;

  if (inviteCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping team invites: ${inviteCount} already exist`);
    return;
  }

  if (options.force && inviteCount > 0) {
    console.log("🗑️  Force mode: Deleting existing team invites...");
    await db.delete(schema.teamInvite).where(eq(schema.teamInvite.teamId, teamId));
  }

  // Get existing users (excluding BDM) for accepted invites
  const existingUsers = await db
    .select({ email: schema.user.email })
    .from(schema.user)
    .where(sql`${schema.user.id} != ${BDM_ID}`)
    .limit(10);

  const inviteStatuses = ["pending", "accepted", "rejected"] as const;
  const dummyInviteEmails = [
    "new.bdr1@example.com",
    "new.bdr2@example.com", 
    "new.bdr3@example.com",
    "new.bdr4@example.com",
    "new.bdr5@example.com"
  ];

  for (let i = 0; i < 5; i++) {
    const status = randomElement(inviteStatuses);
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

    // For accepted invites, use existing user emails; otherwise use dummy emails
    let email: string;
    if (status === "accepted" && existingUsers.length > 0) {
      // Use a random existing user email for accepted invites
      const randomUser = existingUsers[Math.floor(Math.random() * existingUsers.length)]!;
      email = randomUser.email;
    } else {
      // Use dummy email for pending/rejected invites
      email = dummyInviteEmails[i]!;
    }

    await db.insert(schema.teamInvite).values({
      id: generateUUID(),
      teamId,
      email,
      token: `invite-token-${generateUUID()}`,
      invitedBy: BDM_ID,
      status,
      expiresAt,
      createdAt: randomDate(thirtyDaysAgo, now),
      updatedAt: new Date(),
    });
  }

  console.log("✅ Created 5 team invites");
}
