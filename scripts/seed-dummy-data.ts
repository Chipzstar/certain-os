/**
 * Seed Dummy Data Script for Backend Integration Testing
 * 
 * This script creates realistic dummy data for:
 * - Teams and team members (using existing users)
 * - Meetings (15 records)
 * - Calls (20 records)
 * - Email conversations and messages (25 threads)
 * - Email insights (12 records)
 * 
 * Usage: pnpm tsx scripts/seed-dummy-data.ts
 */

import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import postgres from "postgres";
import { randomUUID } from "crypto";
import * as schema from "../src/server/db/schema";
import { env } from "../src/env";

// BDM ID (admin user) provided by the user
const BDM_ID = "ecfdab99-80b1-46a4-ab4b-ac65a4e9c2d7";

// Helper function to generate random date within range
function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

// Helper function to get random element from array
function randomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

async function seedData() {
  // Connect to database
  const conn = postgres(env.DATABASE_URL);
  const db = drizzle(conn, { schema });

  console.log("🌱 Starting to seed database...");

  try {
    // Step 1: Create test team (if doesn't exist)
    const teamId = randomUUID();
    console.log("\n📋 Creating test team...");
    
    await db.insert(schema.team).values({
      id: teamId,
      name: "Test Sales Team",
      managerId: BDM_ID,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).onConflictDoNothing();
    
    console.log(`✅ Created team: ${teamId}`);

    // Step 2: Use existing users as BDR team members
    console.log("\n👥 Adding existing users as BDR team members...");
    
    // Query existing users (excluding the BDM)
    const existingUsers = await db
      .select()
      .from(schema.user)
      .where(sql`${schema.user.id} != ${BDM_ID}`)
      .limit(10); // Get up to 10 users

    if (existingUsers.length === 0) {
      console.log("⚠️  No existing users found (other than BDM). Please create some users first.");
      throw new Error("No existing users available to add as BDRs");
    }

    const bdrIds: string[] = [];
    const bdrMap = new Map<string, { name: string; email: string }>();
    
    // Use up to 4 existing users as BDRs
    const usersToAdd = existingUsers.slice(0, Math.min(4, existingUsers.length));
    
    for (const user of usersToAdd) {
      bdrIds.push(user.id);
      bdrMap.set(user.id, { name: user.name, email: user.email });
      
      // Add to team
      await db.insert(schema.teamMember).values({
        id: randomUUID(),
        teamId,
        userId: user.id,
        role: "bdr",
        joinedAt: new Date(),
      }).onConflictDoNothing();
      
      console.log(`✅ Added BDR to team: ${user.name} (${user.id})`);
    }

    console.log(`📊 Total BDRs added: ${bdrIds.length}`);

    // Step 3: Seed Meetings (15 meetings)
    console.log("\n📅 Seeding meetings...");
    
    const meetingTypes = ["discovery", "demo", "follow-up", "check-in"] as const;
    const meetingStatuses = ["scheduled", "completed", "cancelled", "no-show"] as const;
    const sentiments = ["positive", "neutral", "negative"] as const;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    for (let i = 0; i < 15; i++) {
      const bdrId = randomElement(bdrIds);
      const startTime = randomDate(thirtyDaysAgo, sevenDaysFromNow);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour meeting
      const status = randomElement(meetingStatuses);
      const isPastMeeting = startTime < now;

      await db.insert(schema.meeting).values({
        id: randomUUID(),
        bdrId,
        teamId,
        externalId: `gcal-${randomUUID()}`,
        title: `${randomElement(meetingTypes)} Call with Prospect ${i + 1}`,
        description: `Discussion about potential partnership and product fit. Meeting ${i + 1}.`,
        startTime,
        endTime,
        timezone: "America/New_York",
        attendees: JSON.stringify([
          {
            email: `prospect${i + 1}@company.com`,
            name: `Prospect ${i + 1}`,
            responseStatus: "accepted",
          },
          {
            email: bdrMap.get(bdrId)?.email ?? "bdr@example.com",
            name: bdrMap.get(bdrId)?.name ?? "BDR User",
            responseStatus: "accepted",
          },
        ]),
        organizer: JSON.stringify({
          email: bdrMap.get(bdrId)?.email ?? "bdr@example.com",
          name: bdrMap.get(bdrId)?.name ?? "BDR User",
        }),
        meetingType: randomElement(meetingTypes),
        meetingLink: `https://meet.google.com/${randomUUID().substring(0, 10)}`,
        status: isPastMeeting ? (status === "scheduled" ? "completed" : status) : "scheduled",
        aiSummary: isPastMeeting
          ? `Meeting ${i + 1} covered key topics including budget, timeline, and decision-making process. The prospect showed interest in our solution.`
          : null,
        aiActionItems: isPastMeeting
          ? JSON.stringify([
            `Follow up on pricing discussion`,
            `Send product documentation`,
            `Schedule demo with technical team`,
          ])
          : null,
        sentiment: isPastMeeting ? randomElement(sentiments) : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    
    console.log("✅ Created 15 meetings");

    // Step 4: Seed Calls (20 calls)
    console.log("\n📞 Seeding calls...");
    
    const directions = ["inbound", "outbound"] as const;
    const dispositions = ["connected", "voicemail", "no-answer", "busy", "wrong-number"] as const;
    const callOutcomes = ["meeting-scheduled", "follow-up-needed", "not-interested", "qualified"] as const;
    const callPurposes = ["cold-call", "follow-up", "demo", "discovery"] as const;

    for (let i = 0; i < 20; i++) {
      const bdrId = randomElement(bdrIds);
      const startTime = randomDate(thirtyDaysAgo, now);
      const disposition = randomElement(dispositions);
      const duration = disposition === "connected" ? Math.floor(Math.random() * 1200) + 300 : Math.floor(Math.random() * 120); // 5-20 mins if connected, else 0-2 mins
      const endTime = new Date(startTime.getTime() + duration * 1000);
      const talkTime = Math.floor(duration * (0.3 + Math.random() * 0.3)); // 30-60% talk time
      const listenTime = duration - talkTime;

      await db.insert(schema.call).values({
        id: randomUUID(),
        bdrId,
        teamId,
        salesforceId: `sf-task-${randomUUID()}`,
        salesloftId: Math.random() > 0.5 ? `sl-${randomUUID()}` : null,
        contactEmail: `contact${i + 1}@company.com`,
        contactName: `Contact ${i + 1}`,
        contactPhone: `+1-555-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        accountName: `Account ${Math.floor(Math.random() * 10) + 1}`,
        opportunityId: Math.random() > 0.6 ? `opp-${randomUUID()}` : null,
        direction: randomElement(directions),
        disposition,
        duration,
        startTime,
        endTime,
        subject: `${randomElement(callPurposes)} - Contact ${i + 1}`,
        description: `Call with ${`Contact ${i + 1}`} regarding their interest in our product. ${disposition === "connected" ? "Had a productive conversation." : "Unable to connect."}`,
        recordingUrl: disposition === "connected" ? `https://recordings.example.com/${randomUUID()}` : null,
        transcription: disposition === "connected" ? `Transcription for call ${i + 1}...` : null,
        callOutcome: disposition === "connected" ? randomElement(callOutcomes) : null,
        callPurpose: randomElement(callPurposes),
        aiSummary: disposition === "connected"
          ? `Call ${i + 1} summary: Discussed product features and pricing. Prospect showed interest.`
          : null,
        sentiment: disposition === "connected" ? randomElement(sentiments) : null,
        keyTopics: disposition === "connected"
          ? JSON.stringify(["pricing", "features", "timeline", "integration"])
          : null,
        talkTime: disposition === "connected" ? talkTime : 0,
        listenTime: disposition === "connected" ? listenTime : 0,
        salesforceData: JSON.stringify({
          taskId: `task-${i + 1}`,
          activityDate: startTime.toISOString(),
        }),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    
    console.log("✅ Created 20 calls");

    // Step 5: Seed Email Conversations and Messages (25 threads)
    console.log("\n📧 Seeding email conversations and messages...");
    
    const emailStatuses = ["active", "archived", "snoozed"] as const;
    const intents = ["interested", "question", "reschedule", "not-interested", "out-of-office"] as const;
    const urgencies = ["high", "medium", "low"] as const;

    for (let i = 0; i < 25; i++) {
      const bdrId = randomElement(bdrIds);
      const conversationId = randomUUID();
      const threadId = `thread-${randomUUID()}`;
      const messageCount = Math.floor(Math.random() * 5) + 2; // 2-6 messages per thread
      const lastMessageAt = randomDate(thirtyDaysAgo, now);
      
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
        createdAt: new Date(lastMessageAt.getTime() - messageCount * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      });

      // Create messages in the conversation
      const conversationStartDate = new Date(lastMessageAt.getTime() - (messageCount - 1) * 24 * 60 * 60 * 1000);
      
      for (let j = 0; j < messageCount; j++) {
        const receivedAt = new Date(conversationStartDate.getTime() + j * 24 * 60 * 60 * 1000);
        const direction: "sent" | "received" = j % 2 === 0 ? "received" : "sent"; // Alternate between received and sent
        const isRead = receivedAt < new Date(now.getTime() - 24 * 60 * 60 * 1000) || direction === "sent"; // Read if older than 1 day or sent

        await db.insert(schema.emailMessage).values({
          id: randomUUID(),
          conversationId,
          messageId: `msg-${randomUUID()}`,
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
          intent: direction === "received" ? randomElement(intents) : null,
          intentConfidence: direction === "received" ? Math.random() * 0.3 + 0.7 : null, // 0.7-1.0
          sentiment: randomElement(sentiments),
          urgency: randomElement(urgencies),
          createdAt: new Date(),
        });
      }
    }
    
    console.log("✅ Created 25 email conversations with messages");

    // Step 6: Seed Email Insights (12 insights)
    console.log("\n💡 Seeding email insights...");
    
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
        id: randomUUID(),
        bdrId,
        teamId,
        insightType,
        title: `${insightType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} - Insight ${i + 1}`,
        description: `AI detected ${insightType.replace(/_/g, " ")} for ${bdrMap.get(bdrId)?.name ?? "Unknown BDR"}. Action may be required.`,
        severity,
        actionable: severity !== "info",
        relatedEntityId: randomUUID(),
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

    console.log("\n✨ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   - 1 Team created`);
    console.log(`   - ${bdrIds.length} BDR user(s) added to team`);
    console.log(`   - 15 Meetings created`);
    console.log(`   - 20 Calls created`);
    console.log(`   - 25 Email conversations with messages created`);
    console.log(`   - 12 Email insights created`);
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

