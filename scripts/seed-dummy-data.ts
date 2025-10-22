/**
 * Seed Dummy Data Script for Backend Integration Testing
 * 
 * This script creates realistic dummy data for:
 * - Teams and team members (using existing users)
 * - Team invites (5 records)
 * - Meetings (15 records)
 * - Meeting feedback (10 records)
 * - Calls (20 records)
 * - Call insights (15 records)
 * - Email conversations and messages (25 threads)
 * - Email insights (12 records)
 * - Performance metrics (30 days of data per BDR)
 * - Slack messages (20 records)
 * 
 * Usage:
 *   pnpm seed                                    # Seed all tables
 *   pnpm seed --tables=calls,callInsights       # Seed specific tables
 *   pnpm seed --force                            # Force re-seed (clear existing data)
 *   pnpm seed --tables=callInsights --force     # Force re-seed specific tables
 */

import { db, conn } from "./seed/db";

// Import helper functions
import { generateDateRanges } from "./seed/seed-utils";
import { findOrCreateTeam, findOrAddBDRs, seedTeamInvites } from "./seed/seed-team";
import { seedMeetings, seedMeetingFeedback } from "./seed/seed-meetings";
import { seedCalls, seedCallInsights } from "./seed/seed-calls";
import { seedEmails, seedEmailInsights } from "./seed/seed-emails";
import { seedPerformanceMetrics, seedSlackMessages } from "./seed/seed-metrics";

// BDM ID (admin user) provided by the user
const BDM_ID = "Qb45LQeMsvednPc9KWz7KQZROjK89KdA";
// Parse command line arguments
interface SeedOptions {
  tables: string[];
  force: boolean;
}

function parseArgs(): SeedOptions {
  const args = process.argv.slice(2);
  const options: SeedOptions = {
    tables: [],
    force: false,
  };

  for (const arg of args) {
    if (arg.startsWith("--tables=")) {
      options.tables = arg.substring(9).split(",").map(t => t.trim());
    } else if (arg === "--force") {
      options.force = true;
    }
  }

  // If no tables specified, seed all
  if (options.tables.length === 0) {
    options.tables = ["teams", "teamInvites", "meetings", "meetingFeedback", "calls", "callInsights", "emails", "emailInsights", "performanceMetrics", "slackMessages"];
  }

  return options;
}

function shouldSeedTable(table: string, options: SeedOptions): boolean {
  return options.tables.includes(table);
}

async function seedData() {
  // Parse command line options
  const options = parseArgs();

  console.log("🌱 Starting to seed database...");
  console.log(`📋 Tables to seed: ${options.tables.join(", ")}`);
  console.log(`🔄 Force mode: ${options.force ? "enabled" : "disabled"}`);

  try {
    // Generate common date ranges
    const { now, thirtyDaysAgo, sevenDaysFromNow } = generateDateRanges();

    // Step 1: Find or create team and BDRs
    const teamId = await findOrCreateTeam(db, BDM_ID, options);
    const { bdrIds, bdrMap } = await findOrAddBDRs(db, teamId, BDM_ID, options);

    // Step 2: Seed team-related data
    await seedTeamInvites(db, teamId, BDM_ID, options, thirtyDaysAgo, now);

    // Step 3: Seed meeting-related data
    await seedMeetings(db, teamId, bdrIds, bdrMap, options, thirtyDaysAgo, sevenDaysFromNow, now);
    await seedMeetingFeedback(db, teamId, options);

    // Step 4: Seed call-related data
    const callIds = await seedCalls(db, teamId, bdrIds, options, thirtyDaysAgo, now);
    await seedCallInsights(db, teamId, callIds, options, thirtyDaysAgo, now);

    // Step 5: Seed email-related data
    await seedEmails(db, teamId, bdrIds, options, thirtyDaysAgo, now);
    await seedEmailInsights(db, teamId, bdrIds, BDM_ID, options, thirtyDaysAgo, now);

    // Step 6: Seed performance metrics and Slack messages
    await seedPerformanceMetrics(db, teamId, bdrIds, options, thirtyDaysAgo);
    await seedSlackMessages(db, teamId, bdrIds, BDM_ID, options, thirtyDaysAgo, now);

    // Summary
    console.log("\n✨ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   - Team: ${shouldSeedTable("teams", options) ? "created/updated" : "existing"}`);
    console.log(`   - Team Invites: ${shouldSeedTable("teamInvites", options) ? "seeded" : "skipped"}`);
    console.log(`   - BDRs: ${bdrIds.length} member(s) in team`);
    console.log(`   - Meetings: ${shouldSeedTable("meetings", options) ? "seeded" : "skipped"}`);
    console.log(`   - Meeting Feedback: ${shouldSeedTable("meetingFeedback", options) ? "seeded" : "skipped"}`);
    console.log(`   - Calls: ${shouldSeedTable("calls", options) ? "seeded" : "skipped"}`);
    console.log(`   - Call Insights: ${shouldSeedTable("callInsights", options) ? "seeded" : "skipped"}`);
    console.log(`   - Emails: ${shouldSeedTable("emails", options) ? "seeded" : "skipped"}`);
    console.log(`   - Email Insights: ${shouldSeedTable("emailInsights", options) ? "seeded" : "skipped"}`);
    console.log(`   - Performance Metrics: ${shouldSeedTable("performanceMetrics", options) ? "seeded" : "skipped"}`);
    console.log(`   - Slack Messages: ${shouldSeedTable("slackMessages", options) ? "seeded" : "skipped"}`);
    console.log(`\n🎯 BDM ID: ${BDM_ID}`);
    console.log(`🎯 Team ID: ${teamId}`);
    console.log(`🎯 BDR IDs: ${bdrIds.join(", ")}`);

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  } finally {
    await conn.end();
  }
}

// Run the seed function
seedData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

