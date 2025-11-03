/**
 * Statistics reporting for touchpoint assignments
 */

import { sql } from "drizzle-orm";
import * as schema from "../../../src/server/db/schema";
import type { DB } from "../db";
import type { StatisticsData, EngagementData } from "./types";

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
  const accountEngagement = await db.execute(sql`
    WITH touchpoint_counts AS (
      SELECT "accountId", COUNT(*) as count
      FROM (
        SELECT "accountId" FROM "certain-os_call" WHERE "accountId" IS NOT NULL
        UNION ALL
        SELECT "accountId" FROM "certain-os_meeting" WHERE "accountId" IS NOT NULL
        UNION ALL
        SELECT "accountId" FROM "certain-os_email_conversation" WHERE "accountId" IS NOT NULL
      ) t
      GROUP BY "accountId"
    )
    SELECT 
      COUNT(*) as accounts_with_touchpoints,
      AVG(count) as avg_touchpoints,
      MAX(count) as max_touchpoints
    FROM touchpoint_counts
  `);

  const accountData =
    accountEngagement.rows.length > 0
      ? (accountEngagement.rows[0] as EngagementData)
      : null;

  if (accountData && accountData.accounts_with_touchpoints) {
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
  const prospectEngagement = await db.execute(sql`
    WITH touchpoint_counts AS (
      SELECT "prospectId", COUNT(*) as count
      FROM (
        SELECT "prospectId" FROM "certain-os_call" WHERE "prospectId" IS NOT NULL
        UNION ALL
        SELECT "prospectId" FROM "certain-os_meeting" WHERE "prospectId" IS NOT NULL
        UNION ALL
        SELECT "prospectId" FROM "certain-os_email_conversation" WHERE "prospectId" IS NOT NULL
      ) t
      GROUP BY "prospectId"
    )
    SELECT 
      COUNT(*) as prospects_with_touchpoints,
      AVG(count) as avg_touchpoints,
      MAX(count) as max_touchpoints
    FROM touchpoint_counts
  `);

  const prospectData = prospectEngagement.rows
    ? (prospectEngagement.rows[0] as EngagementData)
    : null;

  if (prospectData && prospectData.prospects_with_touchpoints) {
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

