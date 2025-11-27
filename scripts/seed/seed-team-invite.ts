/**
 * Team invite seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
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
