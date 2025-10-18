/**
 * Seed Dummy Data Script for Backend Integration Testing
 * 
 * This script creates realistic dummy data for:
 * - Teams and team members (using existing users)
 * - Meetings (15 records)
 * - Calls (20 records)
 * - Call insights (15 records)
 * - Email conversations and messages (25 threads)
 * - Email insights (12 records)
 * 
 * Usage:
 *   pnpm seed                                    # Seed all tables
 *   pnpm seed --tables=calls,callInsights       # Seed specific tables
 *   pnpm seed --force                            # Force re-seed (clear existing data)
 *   pnpm seed --tables=callInsights --force     # Force re-seed specific tables
 */

import { drizzle } from "drizzle-orm/postgres-js";
import { sql, eq } from "drizzle-orm";
import postgres from "postgres";
import { randomUUID } from "crypto";
import * as schema from "../src/server/db/schema";
import { env } from "../src/env";

// BDM ID (admin user) provided by the user
const BDM_ID = "0csJdhuqmkQHeR0gLX61Gh8Pj25FmiHq";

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
    options.tables = ["teams", "meetings", "calls", "callInsights", "emails", "emailInsights"];
  }

  return options;
}

function shouldSeedTable(table: string, options: SeedOptions): boolean {
  return options.tables.includes(table);
}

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
  // Parse command line options
  const options = parseArgs();

  // Connect to database
  const conn = postgres(env.DATABASE_URL);
  const db = drizzle(conn, { schema });

  console.log("🌱 Starting to seed database...");
  console.log(`📋 Tables to seed: ${options.tables.join(", ")}`);
  console.log(`🔄 Force mode: ${options.force ? "enabled" : "disabled"}`);

  try {
    // Step 1: Find or create test team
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

        teamId = randomUUID();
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

    // Step 2: Find or add BDR team members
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
      const usersToAdd = existingUsers.slice(0, Math.min(5, existingUsers.length));

      for (const user of usersToAdd) {
        bdrIds.push(user.id);
        bdrMap.set(user.id, { name: user.name, email: user.email });

        if (user.role === "admin") {
          console.log(`🔐 Skipping admin user: ${user.name} (${user.id})`);
          continue;
        }

        // Add to team
        await db.insert(schema.teamMember).values({
          id: randomUUID(),
          teamId,
          userId: user.id,
          role: "bdr",
          joinedAt: new Date(),
        });

        console.log(`✅ Added BDR to team: ${user.name} (${user.id})`);
      }
    }

    console.log(`📊 Total BDRs in team: ${bdrIds.length}`);

    // Common date ranges
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Step 3: Seed Meetings (15 meetings)
    if (shouldSeedTable("meetings", options)) {
      console.log("\n📅 Seeding meetings...");

      // Check existing meetings
      const existingMeetings = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.meeting)
        .where(eq(schema.meeting.teamId, teamId));

      const meetingCount = existingMeetings[0]?.count ?? 0;

      if (meetingCount > 0 && !options.force) {
        console.log(`ℹ️  Skipping meetings: ${meetingCount} already exist`);
      } else {
        if (options.force && meetingCount > 0) {
          console.log("🗑️  Force mode: Deleting existing meetings...");
          await db.delete(schema.meeting).where(eq(schema.meeting.teamId, teamId));
        }

        const meetingTypes = ["discovery", "demo", "follow-up", "check-in"] as const;
        const meetingStatuses = ["scheduled", "completed", "cancelled", "no-show"] as const;
        const sentiments = ["positive", "neutral", "negative"] as const;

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
      }
    }

    // Step 4: Seed Calls (20 calls)
    let callIds: string[] = [];

    if (shouldSeedTable("calls", options)) {
      console.log("\n📞 Seeding calls...");

      // Check existing calls
      const existingCalls = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.call)
        .where(eq(schema.call.teamId, teamId));

      const callCount = existingCalls[0]?.count ?? 0;

      if (callCount > 0 && !options.force) {
        console.log(`ℹ️  Skipping calls: ${callCount} already exist`);

        // Get existing call IDs for call insights
        const existingCallRecords = await db
          .select({ id: schema.call.id })
          .from(schema.call)
          .where(eq(schema.call.teamId, teamId))
          .limit(20);
        callIds = existingCallRecords.map(c => c.id);
      } else {
        if (options.force && callCount > 0) {
          console.log("🗑️  Force mode: Deleting existing calls...");
          await db.delete(schema.call).where(eq(schema.call.teamId, teamId));
        }

        const directions = ["inbound", "outbound"] as const;
        const dispositions = ["connected", "voicemail", "no-answer", "busy", "wrong-number"] as const;
        const callOutcomes = ["meeting-scheduled", "follow-up-needed", "not-interested", "qualified", "objection"] as const;
        const callPurposes = ["cold-call", "follow-up", "demo", "discovery"] as const;
        const sentiments = ["positive", "neutral", "negative"] as const;

        for (let i = 0; i < 20; i++) {
          const bdrId = randomElement(bdrIds);
          const startTime = randomDate(thirtyDaysAgo, now);
          const disposition = randomElement(dispositions);
          const duration = disposition === "connected" ? Math.floor(Math.random() * 1200) + 300 : Math.floor(Math.random() * 120); // 5-20 mins if connected, else 0-2 mins
          const endTime = new Date(startTime.getTime() + duration * 1000);
          const talkTime = Math.floor(duration * (0.3 + Math.random() * 0.3)); // 30-60% talk time
          const listenTime = duration - talkTime;
          const callId = randomUUID();

          callIds.push(callId);

          await db.insert(schema.call).values({
            id: callId,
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
            transcription: disposition === "connected" ? `Transcription for call ${i + 1}. BDR asked discovery questions and discussed product features. Prospect showed genuine interest and raised some concerns about pricing and implementation timeline.` : null,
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
      }
    } else {
      // If not seeding calls but need call IDs for insights, fetch existing ones
      if (shouldSeedTable("callInsights", options)) {
        const existingCallRecords = await db
          .select({ id: schema.call.id })
          .from(schema.call)
          .where(eq(schema.call.teamId, teamId))
          .limit(20);
        callIds = existingCallRecords.map(c => c.id);
      }
    }

    // Step 5: Seed Email Conversations and Messages (25 threads)
    if (shouldSeedTable("emails", options)) {
      console.log("\n📧 Seeding email conversations and messages...");

      // Check existing emails
      const existingEmails = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.emailConversation)
        .where(eq(schema.emailConversation.teamId, teamId));

      const emailCount = existingEmails[0]?.count ?? 0;

      if (emailCount > 0 && !options.force) {
        console.log(`ℹ️  Skipping emails: ${emailCount} conversations already exist`);
      } else {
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
          const conversationId = randomUUID();
          const threadId = `thread-${randomUUID()}`;
          const messageCount = Math.floor(Math.random() * 5) + 2; // 2-6 messages per thread
          const lastMessageAt = randomDate(thirtyDaysAgo, now);

          // Generate conversation-level values (will be set from the last message)
          const latestIntent = randomElement(intents);
          const latestSentiment = randomElement(sentiments);
          const latestUrgency = randomElement(urgencies);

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
    }

    // Step 6: Seed Email Insights (12 insights)
    if (shouldSeedTable("emailInsights", options)) {
      console.log("\n💡 Seeding email insights...");

      // Check existing email insights
      const existingEmailInsights = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.emailInsight)
        .where(eq(schema.emailInsight.teamId, teamId));

      const emailInsightCount = existingEmailInsights[0]?.count ?? 0;

      if (emailInsightCount > 0 && !options.force) {
        console.log(`ℹ️  Skipping email insights: ${emailInsightCount} already exist`);
      } else {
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
      }
    }

    // Step 7: Seed Call Insights (15 insights)
    if (shouldSeedTable("callInsights", options)) {
      console.log("\n💡 Seeding call insights...");

      if (callIds.length === 0) {
        console.log("⚠️  No calls found. Skipping call insights. Please seed calls first.");
      } else {
        // Check existing call insights
        const existingCallInsights = await db
          .select({ count: sql<number>`count(*)` })
          .from(schema.callInsight)
          .where(eq(schema.callInsight.teamId, teamId));

        const callInsightCount = existingCallInsights[0]?.count ?? 0;

        if (callInsightCount > 0 && !options.force) {
          console.log(`ℹ️  Skipping call insights: ${callInsightCount} already exist`);
        } else {
          if (options.force && callInsightCount > 0) {
            console.log("🗑️  Force mode: Deleting existing call insights...");
            await db.delete(schema.callInsight).where(eq(schema.callInsight.teamId, teamId));
          }

          const insightTypes = [
            "low_question_count",
            "missing_follow_up",
            "high_talk_ratio",
            "poor_objection_handling",
            "best_practice",
            "call_quality_low",
            "discovery_gap",
            "next_steps_unclear",
          ] as const;
          const priorities = ["low", "medium", "high", "best-practice"] as const;

          // Create insights for first 15 calls
          const callsToAnalyze = callIds.slice(0, Math.min(15, callIds.length));

          for (let i = 0; i < callsToAnalyze.length; i++) {
            const callId = callsToAnalyze[i]!;

            // Get call details for context
            const [callDetails] = await db
              .select({
                bdrId: schema.call.bdrId,
                duration: schema.call.duration,
                talkTime: schema.call.talkTime,
                listenTime: schema.call.listenTime,
              })
              .from(schema.call)
              .where(eq(schema.call.id, callId));

            if (!callDetails) continue;

            const insightType = randomElement(insightTypes);
            const priority = insightType === "best_practice" ? "best-practice"
              : insightType === "call_quality_low" ? "high"
                : randomElement(priorities);
            const severity = priority === "high" ? "critical"
              : priority === "medium" ? "warning"
                : "info";

            // Generate realistic analysis data based on insight type
            const analysisData = [];
            const recommendations = [];

            if (insightType === "low_question_count") {
              analysisData.push(
                {
                  type: "critical" as const,
                  title: "Low Discovery Question Count",
                  description: "Only 3 discovery questions were asked during this 15-minute call. Aim for 8-10 questions to properly qualify the prospect."
                },
                {
                  type: "warning" as const,
                  title: "Missed BANT Qualification",
                  description: "Key qualification criteria (Budget, Authority, Need, Timeline) were not fully covered."
                }
              );
              recommendations.push(
                "Review the BANT qualification framework before your next call",
                "Use the discovery question bank in the team playbook",
                "Practice active listening to identify follow-up questions"
              );
            } else if (insightType === "high_talk_ratio") {
              const talkRatio = callDetails.talkTime && callDetails.listenTime
                ? Math.round((callDetails.talkTime / (callDetails.talkTime + callDetails.listenTime)) * 100)
                : 65;

              analysisData.push(
                {
                  type: "warning" as const,
                  title: "High Talk Ratio",
                  description: `You spoke for ${talkRatio}% of the call duration. Try to listen more and ask follow-up questions to keep the prospect engaged.`
                },
                {
                  type: "positive" as const,
                  title: "Good Product Knowledge",
                  description: "Demonstrated strong understanding of product features and benefits."
                }
              );
              recommendations.push(
                "Practice the 40/60 rule: aim for 40% talking, 60% listening",
                "Use open-ended questions to encourage prospect participation",
                "Pause after asking questions to let prospects fully respond"
              );
            } else if (insightType === "best_practice") {
              analysisData.push(
                {
                  type: "positive" as const,
                  title: "Excellent Discovery Questions",
                  description: "Asked 10 targeted discovery questions covering all BANT criteria."
                },
                {
                  type: "positive" as const,
                  title: "Effective Objection Handling",
                  description: "Addressed pricing concern with ROI calculator and case study. Turned objection into opportunity."
                },
                {
                  type: "positive" as const,
                  title: "Clear Call to Action",
                  description: "Secured meeting commitment with specific date and time. Sent calendar invite immediately."
                }
              );
              recommendations.push(
                "Document this approach as team best practice",
                "Consider mentoring other reps on cold call technique",
                "Create training video from this call recording"
              );
            } else if (insightType === "missing_follow_up") {
              analysisData.push(
                {
                  type: "critical" as const,
                  title: "No Clear Next Steps",
                  description: "Call ended without scheduling a specific follow-up meeting or defining next steps."
                },
                {
                  type: "warning" as const,
                  title: "Weak Close",
                  description: "Ended with 'I'll reach out' instead of securing commitment."
                }
              );
              recommendations.push(
                "Always propose specific next steps before ending the call",
                "Use calendar booking link during the call",
                "Practice assumptive close techniques"
              );
            } else {
              // Default analysis for other types
              analysisData.push(
                {
                  type: "warning" as const,
                  title: `${insightType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} Detected`,
                  description: `AI analysis identified ${insightType.replace(/_/g, " ")} patterns in this call.`
                }
              );
              recommendations.push(
                "Review call recording for improvement opportunities",
                "Discuss with your manager in next 1-on-1",
                "Practice relevant techniques in role-play sessions"
              );
            }

            await db.insert(schema.callInsight).values({
              id: randomUUID(),
              bdrId: callDetails.bdrId,
              teamId,
              callId,
              insightType,
              title: `${insightType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} - Call ${i + 1}`,
              description: analysisData[0]?.description ?? `AI analysis of call ${i + 1} identified ${insightType.replace(/_/g, " ")}.`,
              severity,
              priority,
              actionable: severity !== "info",
              analysisData: JSON.stringify(analysisData),
              recommendations: JSON.stringify(recommendations),
              metadata: JSON.stringify({
                call_duration: callDetails.duration ?? 0,
                talk_to_listen_ratio: callDetails.talkTime && callDetails.listenTime
                  ? (callDetails.talkTime / callDetails.listenTime)
                  : 1.0,
                question_count: Math.floor(Math.random() * 10) + 3,
                key_topics_covered: ["pricing", "features", "timeline"],
              }),
              dismissedAt: null,
              dismissedBy: null,
              createdAt: randomDate(thirtyDaysAgo, now),
            });
          }

          console.log(`✅ Created ${callsToAnalyze.length} call insights`);
        }
      }
    }

    console.log("\n✨ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   - Team: ${shouldSeedTable("teams", options) ? "created/updated" : "existing"}`);
    console.log(`   - BDRs: ${bdrIds.length} member(s) in team`);
    console.log(`   - Meetings: ${shouldSeedTable("meetings", options) ? "seeded" : "skipped"}`);
    console.log(`   - Calls: ${shouldSeedTable("calls", options) ? "seeded" : "skipped"}`);
    console.log(`   - Call Insights: ${shouldSeedTable("callInsights", options) ? "seeded" : "skipped"}`);
    console.log(`   - Emails: ${shouldSeedTable("emails", options) ? "seeded" : "skipped"}`);
    console.log(`   - Email Insights: ${shouldSeedTable("emailInsights", options) ? "seeded" : "skipped"}`);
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

