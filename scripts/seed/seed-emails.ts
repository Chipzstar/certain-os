/**
 * Email-related seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Helper function to seed email conversations and messages
export async function seedEmails(
  db: DB, 
  teamId: string, 
  bdrIds: string[], 
  accountIds: string[],
  prospectIds: string[],
  options: SeedOptions, 
  thirtyDaysAgo: Date, 
  now: Date
): Promise<void> {
  if (!shouldSeedTable("emails", options)) return;

  console.log("\n📧 Seeding email conversations and messages...");

  // Check existing emails
  const existingEmails = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.emailConversation)
    .where(eq(schema.emailConversation.teamId, teamId));

  const emailCount = existingEmails[0]?.count ?? 0;

  if (emailCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping emails: ${emailCount} conversations already exist`);
    return;
  }

  if (options.force && emailCount > 0) {
    console.log("🗑️  Force mode: Deleting existing email conversations...");
    await db.delete(schema.emailConversation).where(eq(schema.emailConversation.teamId, teamId));
  }

  const emailStatuses = ["active", "archived", "snoozed"] as const;
  const intents = ["interested", "question", "reschedule", "not-interested", "out-of-office"] as const;
  const urgencies = ["high", "medium", "low"] as const;
  const sentiments = ["positive", "neutral", "negative"] as const;

  for (let i = 0; i < 25; i++) {
    const bdrId = randomElement(bdrIds);
    const conversationId = generateUUID();
    const threadId = `thread-${generateUUID()}`;
    const messageCount = Math.floor(Math.random() * 5) + 2; // 2-6 messages per thread
    const lastMessageAt = randomDate(thirtyDaysAgo, now);

    // Generate conversation-level values (will be set from the last message)
    const latestIntent = randomElement(intents);
    const latestSentiment = randomElement(sentiments);
    const latestUrgency = randomElement(urgencies);
    
    // Assign account and prospect (70% of emails have both)
    const hasAccountProspect = Math.random() > 0.3;
    const accountId = hasAccountProspect && accountIds.length > 0 ? randomElement(accountIds) : null;
    const prospectId = hasAccountProspect && prospectIds.length > 0 ? randomElement(prospectIds) : null;

    // Create conversation
    await db.insert(schema.emailConversation).values({
      id: conversationId,
      bdrId,
      teamId,
      threadId,
      subject: `RE: Partnership Discussion - Thread ${i + 1}`,
      lastMessageAt,
      messageCount,
      participants: JSON.stringify([
        `bdr${bdrIds.indexOf(bdrId) + 1}@example.com`,
        `prospect${i + 1}@company.com`,
      ]),
      status: randomElement(emailStatuses),
      labels: JSON.stringify(["INBOX", "IMPORTANT"]),
      // Set conversation-level AI analysis fields
      latestIntent,
      latestSentiment,
      latestUrgency,
      // New fields
      accountId,
      prospectId,
      createdAt: new Date(lastMessageAt.getTime() - messageCount * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
    });

    // Create messages in the conversation
    const conversationStartDate = new Date(lastMessageAt.getTime() - (messageCount - 1) * 24 * 60 * 60 * 1000);

    for (let j = 0; j < messageCount; j++) {
      const receivedAt = new Date(conversationStartDate.getTime() + j * 24 * 60 * 60 * 1000);
      const direction: "sent" | "received" = j % 2 === 0 ? "received" : "sent"; // Alternate between received and sent
      const isRead = receivedAt < new Date(now.getTime() - 24 * 60 * 60 * 1000) || direction === "sent"; // Read if older than 1 day or sent
      const isLastMessage = j === messageCount - 1;

      // For the last message, use the conversation-level values to maintain consistency
      const messageIntent = isLastMessage ? latestIntent : (direction === "received" ? randomElement(intents) : null);
      const messageSentiment = isLastMessage ? latestSentiment : randomElement(sentiments);
      const messageUrgency = isLastMessage ? latestUrgency : randomElement(urgencies);

      await db.insert(schema.emailMessage).values({
        id: generateUUID(),
        conversationId,
        messageId: `msg-${generateUUID()}`,
        from: direction === "sent"
          ? `bdr${bdrIds.indexOf(bdrId) + 1}@example.com`
          : `prospect${i + 1}@company.com`,
        to: JSON.stringify([
          direction === "received"
            ? `bdr${bdrIds.indexOf(bdrId) + 1}@example.com`
            : `prospect${i + 1}@company.com`,
        ]),
        cc: Math.random() > 0.7 ? JSON.stringify([`manager@example.com`]) : null,
        bcc: null,
        subject: `RE: Partnership Discussion - Thread ${i + 1}`,
        body: `This is message ${j + 1} in conversation ${i + 1}. ${direction === "sent" ? "Following up on our previous discussion." : "Thank you for reaching out. I'm interested in learning more."}`,
        bodyHtml: `<p>This is message ${j + 1} in conversation ${i + 1}. ${direction === "sent" ? "Following up on our previous discussion." : "Thank you for reaching out. I'm interested in learning more."}</p>`,
        snippet: `Message ${j + 1} snippet...`,
        receivedAt,
        isRead,
        direction,
        intent: messageIntent,
        intentConfidence: direction === "received" ? Math.random() * 0.3 + 0.7 : null, // 0.7-1.0
        sentiment: messageSentiment,
        urgency: messageUrgency,
        createdAt: new Date(),
      });
    }
  }

  console.log("✅ Created 25 email conversations with messages");
}

// Helper function to seed email insights
export async function seedEmailInsights(db: DB, teamId: string, bdrIds: string[], BDM_ID: string, options: SeedOptions, thirtyDaysAgo: Date, now: Date): Promise<void> {
  if (!shouldSeedTable("emailInsights", options)) return;

  console.log("\n💡 Seeding email insights...");

  // Check existing email insights
  const existingEmailInsights = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.emailInsight)
    .where(eq(schema.emailInsight.teamId, teamId));

  const emailInsightCount = existingEmailInsights[0]?.count ?? 0;

  if (emailInsightCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping email insights: ${emailInsightCount} already exist`);
    return;
  }

  if (options.force && emailInsightCount > 0) {
    console.log("🗑️  Force mode: Deleting existing email insights...");
    await db.delete(schema.emailInsight).where(eq(schema.emailInsight.teamId, teamId));
  }

  const insightTypes = [
    "response_time_slow",
    "engagement_spike",
    "hot_lead",
    "follow_up_needed",
    "competitor_mentioned",
    "pricing_question",
    "decision_maker_engaged",
  ] as const;
  const severities = ["info", "warning", "critical"] as const;
  const relatedEntityTypes = ["email", "conversation", "contact"] as const;

  for (let i = 0; i < 12; i++) {
    const bdrId = randomElement(bdrIds);
    const insightType = randomElement(insightTypes);
    const severity = randomElement(severities);

    await db.insert(schema.emailInsight).values({
      id: generateUUID(),
      bdrId,
      teamId,
      insightType,
      title: `${insightType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} - Insight ${i + 1}`,
      description: `AI detected ${insightType.replace(/_/g, " ")} for BDR. Action may be required.`,
      severity,
      actionable: severity !== "info",
      relatedEntityId: generateUUID(),
      relatedEntityType: randomElement(relatedEntityTypes),
      metadata: JSON.stringify({
        detectedAt: new Date().toISOString(),
        confidence: Math.random() * 0.3 + 0.7,
      }),
      dismissedAt: Math.random() > 0.7 ? randomDate(thirtyDaysAgo, now) : null,
      dismissedBy: Math.random() > 0.7 ? BDM_ID : null,
      createdAt: randomDate(thirtyDaysAgo, now),
    });
  }

  console.log("✅ Created 12 email insights");
}
