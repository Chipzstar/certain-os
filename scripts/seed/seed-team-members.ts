/**
 * Team member seeding functions
 */

import { and, eq, ne } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import type { DB } from "./db";
import { generateUUID, shouldSeedTable } from "./seed-utils";

interface SeedOptions {
    tables: string[];
    force: boolean;
}

const MAX_TEAM_SIZE = 10;

// Helper function to find or add BDR team members
export async function findOrAddBDRs(
    db: DB,
    teamId: string,
    BDM_ID: string,
    options: SeedOptions,
    teamSize?: number
): Promise<{ bdrIds: string[], bdrMap: Map<string, { name: string; email: string }> }> {
    const maxTeamSize = Math.min(teamSize ?? MAX_TEAM_SIZE, MAX_TEAM_SIZE);
    console.log("\n👥 Finding or adding BDR team members...");
    if (teamSize !== undefined) {
        console.log(`📏 Team size limit: ${maxTeamSize}`);
    }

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

    // If not seeding teamMembers, use existing members
    if (!shouldSeedTable("teamMembers", options)) {
        if (existingMembers.length === 0) {
            console.log("⚠️  No existing team members found. Please seed teamMembers first or run without --tables filter.");
            throw new Error("No team members found");
        }

        // Use existing team members, but limit to maxTeamSize if specified
        const membersToUse = existingMembers.slice(0, maxTeamSize);
        for (const member of membersToUse) {
            bdrIds.push(member.userId);
            bdrMap.set(member.userId, {
                name: member.userName ?? "Unknown User",
                email: member.userEmail ?? "unknown@example.com"
            });
        }
        if (existingMembers.length > maxTeamSize) {
            console.log(`✅ Using ${membersToUse.length} of ${existingMembers.length} existing team members (limited to ${maxTeamSize})`);
        } else {
            console.log(`✅ Using ${membersToUse.length} existing team members`);
        }
        return { bdrIds, bdrMap };
    }

    // Seeding teamMembers table
    if (existingMembers.length > 0 && !options.force) {
        // Use existing team members, but limit to maxTeamSize if specified
        const membersToUse = existingMembers.slice(0, maxTeamSize);
        for (const member of membersToUse) {
            bdrIds.push(member.userId);
            bdrMap.set(member.userId, {
                name: member.userName ?? "Unknown User",
                email: member.userEmail ?? "unknown@example.com"
            });
        }
        if (existingMembers.length > maxTeamSize) {
            console.log(`✅ Using ${membersToUse.length} of ${existingMembers.length} existing team members (limited to ${maxTeamSize})`);
        } else {
            console.log(`✅ Using ${membersToUse.length} existing team members`);
        }
    } else {
        if (options.force && existingMembers.length > 0) {
            console.log("🗑️  Force mode: Removing existing team members...");
            await db.delete(schema.teamMember).where(eq(schema.teamMember.teamId, teamId));
        }

        // Query existing users (excluding the BDM)
        const existingUsers = await db
            .select()
            .from(schema.user)
            .where(
                and(
                    ne(schema.user.id, BDM_ID),
                    ne(schema.user.role, "admin")
                )
            )
            .limit(maxTeamSize);

        if (existingUsers.length === 0) {
            console.log("⚠️  No existing users found (other than BDM). Please create some users first.");
            throw new Error("No existing users available to add as BDRs");
        }

        // Use up to maxTeamSize existing users as BDRs
        const usersToAdd = existingUsers.slice(0, Math.min(maxTeamSize, existingUsers.length));

        for (const user of usersToAdd) {
            bdrIds.push(user.id);
            bdrMap.set(user.id, { name: user.name, email: user.email });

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

