/**
 * Call-related seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID, generateRandomPhone } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Helper function to seed calls
export async function seedCalls(
  db: DB, 
  teamId: string, 
  bdrIds: string[], 
  accountIds: string[],
  prospectIds: string[],
  options: SeedOptions, 
  thirtyDaysAgo: Date, 
  now: Date
): Promise<string[]> {
  if (!shouldSeedTable("calls", options)) {
    // If not seeding calls but need call IDs for insights, fetch existing ones
    if (shouldSeedTable("callInsights", options)) {
      const existingCallRecords = await db
        .select({ id: schema.call.id })
        .from(schema.call)
        .where(eq(schema.call.teamId, teamId))
        .limit(20);
      return existingCallRecords.map(c => c.id);
    }
    return [];
  }

  console.log("\n📞 Seeding calls...");

  // Check existing calls
  const existingCalls = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.call)
    .where(eq(schema.call.teamId, teamId));

  const callCount = existingCalls[0]?.count ?? 0;
  const callIds: string[] = [];

  if (callCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping calls: ${callCount} already exist`);

    // Get existing call IDs for call insights
    const existingCallRecords = await db
      .select({ id: schema.call.id })
      .from(schema.call)
      .where(eq(schema.call.teamId, teamId))
      .limit(20);
    return existingCallRecords.map(c => c.id);
  }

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
    const duration = disposition === "connected" ? Math.floor(Math.random() * 1200) + 300 : Math.floor(Math.random() * 120);
    const endTime = new Date(startTime.getTime() + duration * 1000);
    const talkTime = Math.floor(duration * (0.3 + Math.random() * 0.3));
    const listenTime = duration - talkTime;
    const callId = generateUUID();
    
    // Assign account and prospect (70% of calls have both)
    // Assign account and prospect (70% of calls have both)
    const hasAccountProspect = Math.random() > 0.3;
    let accountId: string | null = null;
    let prospectId: string | null = null;
    if (hasAccountProspect) {
      accountId = randomElement(accountIds);
      prospectId = randomElement(prospectIds);
    }

    callIds.push(callId);

    await db.insert(schema.call).values({
      id: callId,
      bdrId,
      teamId,
      salesforceId: `sf-task-${generateUUID()}`,
      salesloftId: Math.random() > 0.5 ? `sl-${generateUUID()}` : null,
      contactEmail: `contact${i + 1}@company.com`,
      contactName: `Contact ${i + 1}`,
      contactPhone: generateRandomPhone(),
      opportunityId: Math.random() > 0.6 ? `opp-${generateUUID()}` : null,
      direction: randomElement(directions),
      disposition,
      duration,
      startTime,
      endTime,
      subject: `${randomElement(callPurposes)} - Contact ${i + 1}`,
      description: `Call with ${`Contact ${i + 1}`} regarding their interest in our product. ${disposition === "connected" ? "Had a productive conversation." : "Unable to connect."}`,
      recordingUrl: disposition === "connected" ? `https://recordings.example.com/${generateUUID()}` : null,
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
      // New fields
      accountId,
      prospectId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  console.log("✅ Created 20 calls");
  return callIds;
}

// Helper function to seed call insights
export async function seedCallInsights(db: DB, teamId: string, callIds: string[], options: SeedOptions, thirtyDaysAgo: Date, now: Date): Promise<void> {
  if (!shouldSeedTable("callInsights", options)) return;

  console.log("\n💡 Seeding call insights...");

  if (callIds.length === 0) {
    console.log("⚠️  No calls found. Skipping call insights. Please seed calls first.");
    return;
  }

  // Check existing call insights
  const existingCallInsights = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.callInsight)
    .where(eq(schema.callInsight.teamId, teamId));

  const callInsightCount = existingCallInsights[0]?.count ?? 0;

  if (callInsightCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping call insights: ${callInsightCount} already exist`);
    return;
  }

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
      id: generateUUID(),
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
