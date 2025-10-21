/**
 * Performance metrics and Slack message seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Helper function to seed performance metrics
export async function seedPerformanceMetrics(db: DB, teamId: string, bdrIds: string[], options: SeedOptions, thirtyDaysAgo: Date): Promise<void> {
  if (!shouldSeedTable("performanceMetrics", options)) return;

  console.log("\n📊 Seeding performance metrics...");

  // Check existing performance metrics
  const existingMetrics = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.performanceMetric)
    .where(eq(schema.performanceMetric.teamId, teamId));

  const metricsCount = existingMetrics[0]?.count ?? 0;

  if (metricsCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping performance metrics: ${metricsCount} already exist`);
    return;
  }

  if (options.force && metricsCount > 0) {
    console.log("🗑️  Force mode: Deleting existing performance metrics...");
    await db.delete(schema.performanceMetric).where(eq(schema.performanceMetric.teamId, teamId));
  }

  // Generate 30 days of performance data for each BDR
  const daysToGenerate = 30;
  const startDate = new Date(thirtyDaysAgo);
  startDate.setHours(0, 0, 0, 0);

  for (const bdrId of bdrIds) {
    for (let day = 0; day < daysToGenerate; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day);

      // Skip weekends (Saturday = 6, Sunday = 0)
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        continue;
      }

      // Generate realistic daily metrics
      const emailsSent = Math.floor(Math.random() * 25) + 10; // 10-35 emails
      const emailsReceived = Math.floor(emailsSent * (0.1 + Math.random() * 0.2)); // 10-30% response rate
      const emailResponseRate = emailsReceived / emailsSent;
      const avgEmailResponseTime = Math.floor(Math.random() * 8) + 2; // 2-10 hours

      const meetingsScheduled = Math.floor(Math.random() * 3) + 1; // 1-3 meetings
      const meetingsCompleted = Math.floor(meetingsScheduled * (0.7 + Math.random() * 0.2)); // 70-90% show rate
      const meetingNoShows = meetingsScheduled - meetingsCompleted;
      const meetingConversionRate = meetingsCompleted / meetingsScheduled;

      const callsMade = Math.floor(Math.random() * 50) + 20; // 20-70 calls
      const callsConnected = Math.floor(callsMade * (0.15 + Math.random() * 0.1)); // 15-25% connect rate
      const callsVoicemail = Math.floor(callsMade * (0.3 + Math.random() * 0.2)); // 30-50% voicemail
      const callsNoAnswer = callsMade - callsConnected - callsVoicemail;
      const averageCallDuration = Math.floor(Math.random() * 300) + 120; // 2-7 minutes
      const callConnectRate = callsConnected / callsMade;
      const talkToListenRatio = 0.35 + Math.random() * 0.1; // 35-45% talk time

      const leadsGenerated = Math.floor(Math.random() * 5) + 2; // 2-6 leads
      const leadsQualified = Math.floor(leadsGenerated * (0.4 + Math.random() * 0.3)); // 40-70% qualification
      const opportunitiesCreated = Math.floor(leadsQualified * (0.6 + Math.random() * 0.3)); // 60-90% conversion
      const pipelineValue = opportunitiesCreated * (Math.floor(Math.random() * 40000) + 10000); // $10k-$50k per opp

      await db.insert(schema.performanceMetric).values({
        id: generateUUID(),
        bdrId,
        teamId,
        date: currentDate,
        emailsSent,
        emailsReceived,
        emailResponseRate,
        avgEmailResponseTime,
        meetingsScheduled,
        meetingsCompleted,
        meetingNoShows,
        meetingConversionRate,
        callsMade,
        callsConnected,
        callsVoicemail,
        callsNoAnswer,
        averageCallDuration,
        callConnectRate,
        talkToListenRatio,
        leadsGenerated,
        leadsQualified,
        opportunitiesCreated,
        pipelineValue,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  console.log(`✅ Created performance metrics for ${bdrIds.length} BDRs over 30 days`);
}

// Helper function to seed Slack messages
export async function seedSlackMessages(db: DB, teamId: string, bdrIds: string[], BDM_ID: string, options: SeedOptions, thirtyDaysAgo: Date, now: Date): Promise<void> {
  if (!shouldSeedTable("slackMessages", options)) return;

  console.log("\n💬 Seeding Slack messages...");

  // Check existing Slack messages
  const existingSlackMessages = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.slackMessage)
    .where(eq(schema.slackMessage.teamId, teamId));

  const slackMessageCount = existingSlackMessages[0]?.count ?? 0;

  if (slackMessageCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping Slack messages: ${slackMessageCount} already exist`);
    return;
  }

  if (options.force && slackMessageCount > 0) {
    console.log("🗑️  Force mode: Deleting existing Slack messages...");
    await db.delete(schema.slackMessage).where(eq(schema.slackMessage.teamId, teamId));
  }

  const messageTypes = ["insight", "action", "alert", "feedback"] as const;
  const statuses = ["sent", "delivered", "read", "failed"] as const;
  const relatedEntityTypes = ["email", "meeting", "call", "insight"] as const;

  for (let i = 0; i < 20; i++) {
    const bdrId = randomElement(bdrIds);
    const messageType = randomElement(messageTypes);
    const status = randomElement(statuses);
    const sentAt = randomDate(thirtyDaysAgo, now);

    await db.insert(schema.slackMessage).values({
      id: generateUUID(),
      sentByBdmId: BDM_ID,
      sentToBdrId: bdrId,
      teamId,
      slackMessageId: `slack-msg-${generateUUID()}`,
      slackChannelId: `dm-${generateUUID()}`,
      slackWorkspaceId: "T1234567890",
      messageType,
      title: `${messageType.charAt(0).toUpperCase() + messageType.slice(1)} Alert - ${i + 1}`,
      content: `This is a ${messageType} message from your BDM. ${messageType === "insight" ? "AI detected an interesting pattern in your recent activity." : messageType === "action" ? "Please follow up on the lead from yesterday's call." : messageType === "alert" ? "Alert: High priority prospect has engaged with your email." : "Great job on the demo call - the prospect showed strong interest."}`,
      relatedEntityId: generateUUID(),
      relatedEntityType: randomElement(relatedEntityTypes),
      status,
      sentAt,
      deliveredAt: status === "delivered" || status === "read" ? new Date(sentAt.getTime() + Math.random() * 60000) : null,
      createdAt: new Date(),
    });
  }

  console.log("✅ Created 20 Slack messages");
}
