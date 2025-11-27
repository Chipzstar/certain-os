/**
 * Database operations for touchpoint assignments and mappings
 */

import { eq } from "drizzle-orm";
import * as schema from "../../../src/server/db/schema";
import { generateUUID } from "../seed-utils";
import type { DB } from "../db";
import type { TouchpointAssignment, AccountData } from "./types";

/**
 * Update touchpoints with account and prospect assignments
 */
export async function updateTouchpoints(
  db: DB,
  assignments: TouchpointAssignment[]
): Promise<void> {
  const calls = assignments.filter((a) => a.touchpointType === "call");
  const meetings = assignments.filter((a) => a.touchpointType === "meeting");
  const emails = assignments.filter((a) => a.touchpointType === "email");

  // Update calls
  if (calls.length > 0) {
    for (const assignment of calls) {
      await db
        .update(schema.call)
        .set({
          accountId: assignment.accountId,
          prospectId: assignment.prospectId,
          updatedAt: new Date(),
        })
        .where(eq(schema.call.id, assignment.touchpointId));
    }
    console.log(`  ✓ Updated ${calls.length} calls`);
  }

  // Update meetings
  if (meetings.length > 0) {
    for (const assignment of meetings) {
      await db
        .update(schema.meeting)
        .set({
          accountId: assignment.accountId,
          prospectId: assignment.prospectId,
          updatedAt: new Date(),
        })
        .where(eq(schema.meeting.id, assignment.touchpointId));
    }
    console.log(`  ✓ Updated ${meetings.length} meetings`);
  }

  // Update emails
  if (emails.length > 0) {
    for (const assignment of emails) {
      await db
        .update(schema.emailConversation)
        .set({
          accountId: assignment.accountId,
          prospectId: assignment.prospectId,
          updatedAt: new Date(),
        })
        .where(eq(schema.emailConversation.id, assignment.touchpointId));
    }
    console.log(`  ✓ Updated ${emails.length} email conversations`);
  }
}

/**
 * Create touchpoint mappings for email and domain-based resolution
 */
export async function createTouchpointMappings(
  db: DB,
  assignments: TouchpointAssignment[],
  accounts: AccountData[]
): Promise<void> {
  // Delete existing auto mappings
  await db
    .delete(schema.touchpointMapping)
    .where(eq(schema.touchpointMapping.source, "auto"));

  const { emailMappings, domainMappings } = buildMappings(assignments);

  // Insert email mappings
  await insertEmailMappings(db, emailMappings);

  // Insert domain mappings
  await insertDomainMappings(db, domainMappings);
}

/**
 * Build email and domain mappings from assignments
 */
function buildMappings(assignments: TouchpointAssignment[]): {
  emailMappings: Map<string, TouchpointAssignment>;
  domainMappings: Map<string, { accountId: string; teamId: string }>;
} {
  const emailMappings = new Map<string, TouchpointAssignment>();
  const domainMappings = new Map<string, { accountId: string; teamId: string }>();

  for (const assignment of assignments) {
    if (assignment.prospectEmail) {
      const email = assignment.prospectEmail.toLowerCase();

      // Email mapping
      if (!emailMappings.has(email)) {
        emailMappings.set(email, assignment);
      }

      // Domain mapping
      const domain = email.split("@")[1];
      if (domain && assignment.accountId && !domainMappings.has(domain)) {
        domainMappings.set(domain, {
          accountId: assignment.accountId,
          teamId: assignment.teamId,
        });
      }
    }
  }

  return { emailMappings, domainMappings };
}

/**
 * Insert email mappings in batches
 */
async function insertEmailMappings(
  db: DB,
  emailMappings: Map<string, TouchpointAssignment>
): Promise<void> {
  const emailMappingValues = Array.from(emailMappings.entries()).map(
    ([email, assignment]) => ({
      id: `mapping-email-${generateUUID()}`,
      teamId: assignment.teamId,
      identifier: email,
      identifierType: "email" as const,
      accountId: assignment.accountId,
      prospectId: assignment.prospectId,
      source: "auto" as const,
      confidence: 0.95,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  );

  if (emailMappingValues.length > 0) {
    const batchSize = 50;
    for (let i = 0; i < emailMappingValues.length; i += batchSize) {
      const batch = emailMappingValues.slice(i, i + batchSize);
      await db.insert(schema.touchpointMapping).values(batch);
    }
    console.log(`  ✓ Created ${emailMappingValues.length} email mappings`);
  }
}

/**
 * Insert domain mappings in batches
 */
async function insertDomainMappings(
  db: DB,
  domainMappings: Map<string, { accountId: string; teamId: string }>
): Promise<void> {
  const domainMappingValues = Array.from(domainMappings.entries()).map(
    ([domain, data]) => ({
      id: `mapping-domain-${generateUUID()}`,
      teamId: data.teamId,
      identifier: domain,
      identifierType: "domain" as const,
      accountId: data.accountId,
      prospectId: null,
      source: "auto" as const,
      confidence: 0.85,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  );

  if (domainMappingValues.length > 0) {
    const batchSize = 50;
    for (let i = 0; i < domainMappingValues.length; i += batchSize) {
      const batch = domainMappingValues.slice(i, i + batchSize);
      await db.insert(schema.touchpointMapping).values(batch);
    }
    console.log(`  ✓ Created ${domainMappingValues.length} domain mappings`);
  }
}





