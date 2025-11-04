/**
 * Statistics reporting for touchpoint assignments
 */

import { sql, avg, max, count, isNotNull } from "drizzle-orm";
import { union } from "drizzle-orm/pg-core";
import * as schema from "../../../src/server/db/schema";
import type { DB } from "../db";
import type { StatisticsData } from "./types";

/**
 * Print comprehensive statistics after assignment
 */
export async function printStatistics(db: DB): Promise<void> {
  console.log("\n" + "=".repeat(60));
  console.log("ASSIGNMENT STATISTICS");
  console.log("=".repeat(60));

  await printTouchpointStats(db);
  await printAccountEngagement(db);
  await printProspectEngagement(db);
  await printMappingStats(db);

  console.log("\n" + "=".repeat(60));
}

/**
 * Print touchpoint assignment statistics
 */
async function printTouchpointStats(db: DB): Promise<void> {
  // Calls
  const callStats = await db
    .select({
      total: sql<number>`count(*)`,
      withAccount: sql<number>`count(${schema.call.accountId})`,
      withProspect: sql<number>`count(${schema.call.prospectId})`,
    })
    .from(schema.call);

  const callData = callStats[0];
  if (callData) {
    printTouchpointRow("Calls", callData);
  }

  // Meetings
  const meetingStats = await db
    .select({
      total: sql<number>`count(*)`,
      withAccount: sql<number>`count(${schema.meeting.accountId})`,
      withProspect: sql<number>`count(${schema.meeting.prospectId})`,
    })
    .from(schema.meeting);

  const meetingData = meetingStats[0];
  if (meetingData) {
    printTouchpointRow("Meetings", meetingData);
  }

  // Emails
  const emailStats = await db
    .select({
      total: sql<number>`count(*)`,
      withAccount: sql<number>`count(${schema.emailConversation.accountId})`,
      withProspect: sql<number>`count(${schema.emailConversation.prospectId})`,
    })
    .from(schema.emailConversation);

  const emailData = emailStats[0];
  if (emailData) {
    printTouchpointRow("Email Conversations", emailData);
  }
}

/**
 * Print a single touchpoint statistics row
 */
function printTouchpointRow(label: string, data: StatisticsData): void {
  const accountPct = Math.round(
    (Number(data.withAccount) / Number(data.total)) * 100
  );
  const prospectPct = Math.round(
    (Number(data.withProspect) / Number(data.total)) * 100
  );

  console.log(`\n${label}: ${data.total} total`);
  console.log(`  - With account: ${data.withAccount} (${accountPct}%)`);
  console.log(`  - With prospect: ${data.withProspect} (${prospectPct}%)`);
}

/**
 * Print account engagement statistics
 */
async function printAccountEngagement(db: DB): Promise<void> {
  // Create union of all touchpoints with accountId
  const callAccounts = db
    .select({ accountId: schema.call.accountId })
    .from(schema.call)
    .where(isNotNull(schema.call.accountId));

  const meetingAccounts = db
    .select({ accountId: schema.meeting.accountId })
    .from(schema.meeting)
    .where(isNotNull(schema.meeting.accountId));

  const emailAccounts = db
    .select({ accountId: schema.emailConversation.accountId })
    .from(schema.emailConversation)
    .where(isNotNull(schema.emailConversation.accountId));

  // Combine all touchpoints
  const allTouchpoints = union(callAccounts, meetingAccounts, emailAccounts).as("touchpoints");

  // Count touchpoints per account
  const touchpointCounts = db
    .select({
      accountId: allTouchpoints.accountId,
      count: count().as("count"),
    })
    .from(allTouchpoints)
    .groupBy(allTouchpoints.accountId)
    .as("touchpoint_counts");

  // Get aggregated statistics
  const accountEngagement = await db
    .select({
      accounts_with_touchpoints: count(touchpointCounts.accountId),
      avg_touchpoints: avg(touchpointCounts.count),
      max_touchpoints: max(touchpointCounts.count),
    })
    .from(touchpointCounts);

  const accountData = accountEngagement[0];

  if (accountData && Number(accountData.accounts_with_touchpoints) > 0) {
    console.log(`\nAccount Engagement:`);
    console.log(
      `  - Accounts with touchpoints: ${accountData.accounts_with_touchpoints}`
    );
    console.log(
      `  - Avg touchpoints per account: ${Number(accountData.avg_touchpoints).toFixed(1)}`
    );
    console.log(
      `  - Max touchpoints for one account: ${accountData.max_touchpoints}`
    );
  }
}

/**
 * Print prospect engagement statistics
 */
async function printProspectEngagement(db: DB): Promise<void> {
  // Create union of all touchpoints with prospectId
  const callProspects = db
    .select({ prospectId: schema.call.prospectId })
    .from(schema.call)
    .where(isNotNull(schema.call.prospectId));

  const meetingProspects = db
    .select({ prospectId: schema.meeting.prospectId })
    .from(schema.meeting)
    .where(isNotNull(schema.meeting.prospectId));

  const emailProspects = db
    .select({ prospectId: schema.emailConversation.prospectId })
    .from(schema.emailConversation)
    .where(isNotNull(schema.emailConversation.prospectId));

  // Combine all touchpoints
  const allTouchpoints = union(callProspects, meetingProspects, emailProspects).as("touchpoints");

  // Count touchpoints per prospect
  const touchpointCounts = db
    .select({
      prospectId: allTouchpoints.prospectId,
      count: count().as("count"),
    })
    .from(allTouchpoints)
    .groupBy(allTouchpoints.prospectId)
    .as("touchpoint_counts");

  // Get aggregated statistics
  const prospectEngagement = await db
    .select({
      prospects_with_touchpoints: count(touchpointCounts.prospectId),
      avg_touchpoints: avg(touchpointCounts.count),
      max_touchpoints: max(touchpointCounts.count),
    })
    .from(touchpointCounts);

  const prospectData = prospectEngagement[0];

  if (prospectData && Number(prospectData.prospects_with_touchpoints) > 0) {
    console.log(`\nProspect Engagement:`);
    console.log(
      `  - Prospects with touchpoints: ${prospectData.prospects_with_touchpoints}`
    );
    console.log(
      `  - Avg touchpoints per prospect: ${Number(prospectData.avg_touchpoints).toFixed(1)}`
    );
    console.log(
      `  - Max touchpoints for one prospect: ${prospectData.max_touchpoints}`
    );
  }
}

/**
 * Print touchpoint mapping statistics
 */
async function printMappingStats(db: DB): Promise<void> {
  const mappingStats = await db
    .select({
      total: sql<number>`count(*)`,
      emails: sql<number>`count(*) filter (where "identifierType" = 'email')`,
      domains: sql<number>`count(*) filter (where "identifierType" = 'domain')`,
    })
    .from(schema.touchpointMapping);

  const mappingData = mappingStats[0];
  if (mappingData) {
    console.log(`\nTouchpoint Mappings: ${mappingData.total} total`);
    console.log(`  - Email mappings: ${mappingData.emails}`);
    console.log(`  - Domain mappings: ${mappingData.domains}`);
  }
}


