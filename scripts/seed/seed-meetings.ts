/**
 * Meeting-related seeding functions
 */

import { sql, eq, inArray } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Helper function to seed meetings
export async function seedMeetings(
  db: DB, 
  teamId: string, 
  bdrIds: string[], 
  bdrMap: Map<string, { name: string; email: string }>, 
  accountIds: string[],
  prospectIds: string[],
  options: SeedOptions, 
  thirtyDaysAgo: Date, 
  sevenDaysFromNow: Date, 
  now: Date
): Promise<void> {
  if (!shouldSeedTable("meetings", options)) return;

  console.log("\n📅 Seeding meetings...");

  // Check existing meetings
  const existingMeetings = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.meeting)
    .where(eq(schema.meeting.teamId, teamId));

  const meetingCount = existingMeetings[0]?.count ?? 0;

  if (meetingCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping meetings: ${meetingCount} already exist`);
    return;
  }

  if (options.force && meetingCount > 0) {
    console.log("🗑️  Force mode: Deleting existing meetings...");
    await db.delete(schema.meeting).where(eq(schema.meeting.teamId, teamId));
  }

  const meetingTypes = ["discovery", "demo", "follow-up", "check-in"] as const;
  const meetingStatuses = ["scheduled", "completed", "cancelled", "no-show"] as const;
  const sentiments = ["positive", "neutral", "negative"] as const;
  const recordingStatuses = ["idle", "scheduled", "joining", "recording", "processing", "completed", "failed"] as const;

  for (let i = 0; i < 15; i++) {
    const bdrId = randomElement(bdrIds);
    const startTime = randomDate(thirtyDaysAgo, sevenDaysFromNow);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour meeting
    const status = randomElement(meetingStatuses);
    const isPastMeeting = startTime < now;
    const hasRecording = isPastMeeting && Math.random() > 0.5; // 50% of past meetings have recordings
    const recordingStatus = hasRecording ? "completed" : "idle";
    
    // Assign account and prospect (70% of meetings have both)
    const hasAccountProspect = Math.random() > 0.3;
    const accountId = hasAccountProspect && accountIds.length > 0 ? randomElement(accountIds) : null;
    const prospectId = hasAccountProspect && prospectIds.length > 0 ? randomElement(prospectIds) : null;
    
    // Meeting probability (for scheduled future meetings)
    const probability = isPastMeeting ? (status === "completed" ? 100 : 0) : Math.floor(Math.random() * 40) + 50; // 50-90% for future meetings
    
    // Booked date (2-7 days before meeting)
    const daysBeforeBooked = Math.floor(Math.random() * 5) + 2;
    const booked = new Date(startTime.getTime() - daysBeforeBooked * 24 * 60 * 60 * 1000);

    await db.insert(schema.meeting).values({
      id: generateUUID(),
      bdrId,
      teamId,
      externalId: `gcal-${generateUUID()}`,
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
      meetingLink: `https://meet.google.com/${generateUUID().substring(0, 10)}`,
      status: isPastMeeting ? (status === "scheduled" ? "completed" : status) : "scheduled",
      aiSummary: isPastMeeting
        ? `Meeting ${i + 1} covered key topics including budget, timeline, and decision-making process. The prospect showed interest in our solution.`
        : null,
      aiActionItems: isPastMeeting
        ? JSON.stringify([
          {
            task: "Follow up on pricing discussion",
            owner: "BDR",
            priority: "high",
            due_date: "next week"
          },
          {
            task: "Send product documentation",
            owner: "BDR",
            priority: "medium",
            due_date: null
          },
          {
            task: "Schedule demo with technical team",
            owner: "BDR",
            priority: "high",
            due_date: null
          },
        ])
        : null,
      sentiment: isPastMeeting ? randomElement(sentiments) : null,
      // New fields
      booked,
      alerts: !isPastMeeting && probability < 60 
        ? JSON.stringify([{
          type: "low_show_probability",
          severity: "warning",
          message: "This meeting has a lower than average show-up probability",
          createdAt: new Date().toISOString(),
        }])
        : null,
      probability,
      suggestedActions: !isPastMeeting && probability < 60
        ? JSON.stringify([
          { action: "Send reminder email", priority: "high" },
          { action: "Confirm attendance", priority: "medium" },
        ])
        : null,
      accountId,
      prospectId,
      // Recall.ai recording fields
      recallBotId: hasRecording ? `bot-${generateUUID()}` : null,
      recordingStatus,
      recordingUrl: hasRecording ? `https://recordings.recall.ai/${generateUUID()}` : null,
      transcriptUrl: hasRecording ? `https://recordings.recall.ai/transcript/${generateUUID()}` : null,
      transcriptData: null,
      hasRecording,
      recordingStartedAt: hasRecording ? new Date(startTime.getTime() + 2 * 60 * 1000) : null, // 2 minutes after start
      recordingCompletedAt: hasRecording ? new Date(endTime.getTime() + 5 * 60 * 1000) : null, // 5 minutes after end
      recordingDuration: hasRecording ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) + (3 * 60) : null, // Duration + buffer time
      recordingError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  console.log("✅ Created 15 meetings");
}

// Helper function to seed meeting feedback
export async function seedMeetingFeedback(db: DB, teamId: string, options: SeedOptions): Promise<void> {
  if (!shouldSeedTable("meetingFeedback", options)) return;

  console.log("\n📝 Seeding meeting feedback...");

  // Get existing meeting IDs for feedback
  const existingMeetings = await db
    .select({ id: schema.meeting.id, bdrId: schema.meeting.bdrId })
    .from(schema.meeting)
    .where(eq(schema.meeting.teamId, teamId))
    .limit(15);

  if (existingMeetings.length === 0) {
    console.log("⚠️  No meetings found. Skipping meeting feedback. Please seed meetings first.");
    return;
  }

  const meetingIds = existingMeetings.map(m => m.id);

  // Check existing meeting feedback
  const existingFeedback = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.meetingFeedback)
    .where(inArray(schema.meetingFeedback.meetingId, meetingIds));

  const feedbackCount = existingFeedback[0]?.count ?? 0;

  if (feedbackCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping meeting feedback: ${feedbackCount} already exist`);
    return;
  }

  if (options.force && feedbackCount > 0) {
    console.log("🗑️  Force mode: Deleting existing meeting feedback...");
    await db.delete(schema.meetingFeedback).where(sql`${schema.meetingFeedback.meetingId} = ANY(${meetingIds})`);
  }

  const qualifications = ["qualified", "not-qualified", "needs-nurture"] as const;
  const budgetRanges = ["$10k-$50k", "$50k-$100k", "$100k-$500k", "$500k+"] as const;
  const sentiments = ["positive", "neutral", "negative"] as const;

  // Create feedback for first 10 meetings
  const meetingsToFeedback = existingMeetings.slice(0, Math.min(10, existingMeetings.length));

  for (const meeting of meetingsToFeedback) {
    const qualification = randomElement(qualifications);
    const sentiment = randomElement(sentiments);
    const qualificationScore = qualification === "qualified" ? Math.floor(Math.random() * 20) + 80 : 
                             qualification === "not-qualified" ? Math.floor(Math.random() * 30) + 10 :
                             Math.floor(Math.random() * 40) + 40;

    await db.insert(schema.meetingFeedback).values({
      id: generateUUID(),
      meetingId: meeting.id,
      bdrId: meeting.bdrId,
      prospectQualification: qualification,
      painPoints: JSON.stringify([
        "Current solution is outdated",
        "Manual processes are inefficient", 
        "Lack of integration between systems"
      ]),
      budget: randomElement(budgetRanges),
      budgetRange: randomElement(budgetRanges),
      timeline: Math.random() > 0.5 ? "Q1 2024" : "Q2 2024",
      decisionMakers: JSON.stringify([
        "CTO",
        "VP of Engineering", 
        "Head of Operations"
      ]),
      nextSteps: "Schedule technical demo with engineering team",
      sentiment,
      qualificationScore,
      aiInsights: `Meeting analysis shows ${qualification} prospect with ${sentiment} sentiment. Key pain points identified around system integration.`,
      keyQuotes: JSON.stringify([
        "\"We're definitely interested in modernizing our approach\"",
        "\"The timeline works well for our roadmap\"",
        "\"I'll need to discuss this with the technical team\""
      ]),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  console.log(`✅ Created ${meetingsToFeedback.length} meeting feedback records`);
}
