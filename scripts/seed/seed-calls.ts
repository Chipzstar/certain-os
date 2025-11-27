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

  // Sample realistic transcript segments for connected calls
  const sampleTranscripts = [
    {
      text: `Speaker 1: Hi, this is John from Acme Corp. Is this a good time to talk?
Speaker 2: Yeah, I have a few minutes. What's this about?
Speaker 1: Great! I wanted to reach out because I noticed your company is in the logistics space. We help companies like yours optimize their route planning and reduce fuel costs by up to 30%. Does that sound like something that could be valuable for your team?
Speaker 2: Potentially. We've been looking at ways to cut costs. What exactly does your solution do?
Speaker 1: Excellent question. Our platform uses AI to analyze your historical route data and current traffic patterns to suggest the most efficient routes in real-time. Can I ask, what's your current process for route planning?
Speaker 2: We mostly use manual planning with some basic GPS routing. It's pretty time-consuming and I'm sure not optimized.
Speaker 1: That's a common challenge. How many routes are you planning per day?
Speaker 2: About 50 to 75 routes daily.
Speaker 1: Got it. And who handles that planning currently?
Speaker 2: We have two dispatchers who spend most of their day on it.
Speaker 1: I see. So there's definitely an opportunity to free up their time and reduce costs. What's your timeline for evaluating new solutions?
Speaker 2: We're in budget planning season now, so the next couple months would be ideal.
Speaker 1: Perfect timing. Would it make sense to schedule a brief demo next week so you can see how this would work for your specific routes?
Speaker 2: Yeah, that would be helpful. How about Tuesday afternoon?
Speaker 1: Tuesday works great. I'll send you a calendar invite for 2 PM. Does that work?
Speaker 2: Yes, that's fine.
Speaker 1: Excellent. I'll send over some case studies from similar logistics companies too. Looking forward to showing you what we can do.`,
      sentenceCount: 23,
      wordCount: 314,
      outcome: "meeting-scheduled",
      sentiment: "positive",
    },
    {
      text: `Speaker 1: Hello, this is Sarah calling from TechSolutions. Am I speaking with the IT director?
Speaker 2: This is he. What can I do for you?
Speaker 1: Thanks for taking my call. I'm reaching out because we provide cybersecurity solutions for mid-size companies. Are cybersecurity concerns something you're actively addressing?
Speaker 2: We already have a security vendor.
Speaker 1: I understand. A lot of our clients did too before they discovered they had gaps in their coverage. When was the last time you did a comprehensive security audit?
Speaker 2: We do quarterly reviews.
Speaker 1: That's good practice. In those reviews, have you identified any concerns about email security or phishing attempts?
Speaker 2: Actually yes, phishing is a constant issue. We had a close call last month.
Speaker 1: That's concerning. Our platform specifically addresses that with AI-powered email filtering that catches 99.7% of phishing attempts. What's currently stopping those threats for you?
Speaker 2: We use the standard Microsoft filters, but stuff gets through.
Speaker 1: Exactly. Standard filters aren't enough anymore. Can I ask, what would happen if an employee clicked on a phishing link and credentials were compromised?
Speaker 2: That would be really bad. We'd have to shut down systems, notify customers, potentially deal with regulatory issues.
Speaker 1: Right, the cost can be massive. Our solution actually costs less than most companies spend responding to a single successful phishing attack. Would it be worth 15 minutes to see how we could layer on top of your existing security?
Speaker 2: I'm interested but I need to discuss with our CISO first.
Speaker 1: Absolutely. How about I send you some information and we schedule a call with both of you next week?
Speaker 2: That works. Send me the info.
Speaker 1: Perfect, I'll get that right over. Thanks for your time.`,
      sentenceCount: 21,
      wordCount: 328,
      outcome: "follow-up-needed",
      sentiment: "neutral",
    },
    {
      text: `Speaker 1: Good afternoon, this is Mike from SalesBoost. Is this the VP of Sales?
Speaker 2: Speaking.
Speaker 1: Great! I'm calling today because we help sales teams increase their conversion rates through AI-powered lead scoring. Is improving conversion rates a priority for your team right now?
Speaker 2: Not really. We're pretty happy with our current process.
Speaker 1: I hear you. Just curious though, what's your current lead-to-opportunity conversion rate?
Speaker 2: I don't have that number off hand, but we're hitting our targets.
Speaker 1: That's great you're hitting targets. Many teams we work with were too, but they discovered they were leaving money on the table by not prioritizing the highest-value leads. If you could increase conversions by even 10%, would that be meaningful?
Speaker 2: Sure, but we've tried lead scoring before and it didn't work.
Speaker 1: What specifically didn't work about it?
Speaker 2: It was too complex and the reps didn't trust the scores.
Speaker 1: That's a common problem with traditional scoring models. Our AI actually learns from your team's successful deals, so the scores reflect what actually converts in your specific market. What if your reps could focus on just the leads that are most likely to close?
Speaker 2: That sounds good in theory, but I really don't have time for another vendor evaluation right now.
Speaker 1: I totally understand. When would be a better time to revisit this?
Speaker 2: Probably not for at least six months. We're in the middle of a CRM migration.
Speaker 1: Got it. That makes sense. I'll follow up with you in Q2 then. Sound good?
Speaker 2: Sure.
Speaker 1: Great, thanks for your time today.`,
      sentenceCount: 19,
      wordCount: 293,
      outcome: "not-interested",
      sentiment: "negative",
    },
  ];

  for (let i = 0; i < 20; i++) {
    const bdrId = randomElement(bdrIds);
    const startTime = randomDate(thirtyDaysAgo, now);
    const disposition = randomElement(dispositions);
    const duration = disposition === "connected" ? Math.floor(Math.random() * 1200) + 300 : Math.floor(Math.random() * 120);
    const endTime = new Date(startTime.getTime() + duration * 1000);
    
    // Use sample transcript for some connected calls, with more realistic talk time ratios
    const useTranscript = disposition === "connected" && Math.random() > 0.3;
    const transcriptSample = useTranscript ? randomElement(sampleTranscripts) : null;
    
    // Calculate talk time with more realistic ratios (BDR should talk 40-60% of the time ideally)
    let talkTime: number;
    let listenTime: number;
    if (disposition === "connected") {
      // Some calls have good ratio (40-50%), some have poor ratio (60-75%)
      const hasGoodRatio = Math.random() > 0.3;
      const bdrTalkRatio = hasGoodRatio 
        ? 0.4 + Math.random() * 0.1  // 40-50%
        : 0.6 + Math.random() * 0.15; // 60-75%
      talkTime = Math.floor(duration * bdrTalkRatio);
      listenTime = duration - talkTime;
    } else {
      talkTime = 0;
      listenTime = 0;
    }

    const callId = generateUUID();
    
    // Assign account and prospect (70% of calls have both)
    const hasAccountProspect = Math.random() > 0.3;
    let accountId: string | null = null;
    let prospectId: string | null = null;
    if (hasAccountProspect) {
      accountId = randomElement(accountIds);
      prospectId = randomElement(prospectIds);
    }

    callIds.push(callId);

    // Build transcriptData if we have a transcript
    const transcriptData = useTranscript && transcriptSample
      ? JSON.stringify({
          transcript_id: generateUUID(),
          conversation_id: generateUUID(),
          language_code: "en-US",
          sentence_count: transcriptSample.sentenceCount,
          word_count: transcriptSample.wordCount,
          fetched_at: new Date().toISOString(),
          format_version: "salesloft_v1",
          speaker_count: 2,
          bdr_talk_time: talkTime,
          prospect_talk_time: listenTime,
        })
      : null;

    await db.insert(schema.call).values({
      id: callId,
      bdrId,
      teamId,
      salesforceId: `sf-task-${generateUUID()}`,
      salesloftId: Math.random() > 0.5 ? `sl-${generateUUID()}` : null,
      salesloftCallDataRecordId: disposition === "connected" ? `cdr-${generateUUID()}` : null,
      contactEmail: `contact${i + 1}@company.com`,
      contactName: `Contact ${i + 1}`,
      contactPhone: generateRandomPhone(),
      salesloftConversationUrl: disposition === "connected" ? `https://app.salesloft.com/app/conversation-intelligence/recordings/${generateUUID()}` : null,
      direction: randomElement(directions),
      disposition,
      duration,
      startTime,
      endTime,
      subject: `${randomElement(callPurposes)} - Contact ${i + 1}`,
      description: `Call with ${`Contact ${i + 1}`} regarding their interest in our product. ${disposition === "connected" ? "Had a productive conversation." : "Unable to connect."}`,
      recordingUrl: disposition === "connected" ? `https://recordings.example.com/${generateUUID()}` : null,
      transcriptUrl: useTranscript ? `https://api.salesloft.com/v2/call_data_records/${generateUUID()}/transcript` : null,
      transcriptData: transcriptData,
      callOutcome: disposition === "connected" 
        ? (transcriptSample?.outcome as typeof callOutcomes[number] || randomElement(callOutcomes))
        : null,
      callPurpose: randomElement(callPurposes),
      aiSummary: disposition === "connected"
        ? `Call ${i + 1} summary: Discussed product features and pricing. Prospect showed interest.`
        : null,
      sentiment: disposition === "connected" 
        ? (transcriptSample?.sentiment as typeof sentiments[number] || randomElement(sentiments))
        : null,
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

    // Generate quality score (0-100) based on insight type
    let qualityScore: number;
    if (insightType === "best_practice") {
      qualityScore = 85 + Math.floor(Math.random() * 15); // 85-100
    } else if (insightType === "call_quality_low") {
      qualityScore = 30 + Math.floor(Math.random() * 30); // 30-60
    } else if (insightType === "high_talk_ratio" || insightType === "poor_objection_handling") {
      qualityScore = 45 + Math.floor(Math.random() * 25); // 45-70
    } else {
      qualityScore = 55 + Math.floor(Math.random() * 25); // 55-80
    }

    // Generate confidence score (0.7-0.95) - higher if we have transcript data
    const hasTranscriptData = Math.random() > 0.3; // 70% have transcript data
    const confidence = hasTranscriptData 
      ? 0.8 + Math.random() * 0.15  // 0.8-0.95 with transcript
      : 0.7 + Math.random() * 0.15; // 0.7-0.85 without transcript

    // Calculate talk-to-listen ratio for use in analysis
    const talkToListenRatio = callDetails.talkTime && callDetails.listenTime
      ? (callDetails.talkTime / callDetails.listenTime)
      : 1.0;
    const bdrTalkPercentage = callDetails.talkTime && callDetails.listenTime
      ? Math.round((callDetails.talkTime / (callDetails.talkTime + callDetails.listenTime)) * 100)
      : 50;

    // Generate realistic analysis data based on insight type
    const analysisData = [];
    const recommendations = [];

    if (insightType === "low_question_count") {
      const questionCount = Math.floor(Math.random() * 3) + 2; // 2-4 questions
      analysisData.push(
        {
          type: "critical" as const,
          title: "Low Discovery Question Count",
          description: `Only ${questionCount} discovery questions asked during this ${Math.floor((callDetails.duration ?? 300) / 60)}-minute call. Best practice is 8-10 questions to properly qualify the prospect and uncover pain points.`
        },
        {
          type: "warning" as const,
          title: "Missed BANT Qualification",
          description: "Key qualification criteria (Budget, Authority, Need, Timeline) were not fully covered. Budget discussion was absent and timeline was not established."
        },
        {
          type: "info" as const,
          title: "Talk-Time Ratio",
          description: `BDR spoke ${bdrTalkPercentage}% of the call. Ideal range is 40-50% to allow prospect engagement.`
        }
      );
      recommendations.push(
        "Use the discovery question framework: Start with pain points, then budget, authority, and timeline",
        "Review the BANT qualification checklist in the team playbook before your next call",
        "Practice active listening - pause 3 seconds after each question before responding",
        "Identify follow-up questions based on prospect's answers rather than rushing to pitch"
      );
    } else if (insightType === "high_talk_ratio") {
      analysisData.push(
        {
          type: "warning" as const,
          title: "High Talk Ratio Detected",
          description: `You spoke for ${bdrTalkPercentage}% of the call duration. Optimal ratio is 40-50% BDR, 50-60% prospect. This limits prospect engagement and discovery.`
        },
        {
          type: "warning" as const,
          title: "Limited Discovery",
          description: "High talk time resulted in only 4 discovery questions asked. More listening would uncover additional pain points and qualification criteria."
        },
        {
          type: "positive" as const,
          title: "Strong Product Knowledge",
          description: "Demonstrated excellent understanding of product features and benefits. Clear articulation of value propositions."
        }
      );
      recommendations.push(
        "Implement the 40/60 rule: aim for 40% talking, 60% listening",
        "Use open-ended questions ('Tell me about...', 'Walk me through...') to encourage longer prospect responses",
        "Pause for 3-5 seconds after asking questions - resist urge to fill silence",
        "Record and review this call to identify moments where you could have listened more"
      );
    } else if (insightType === "best_practice") {
      const discoveryCount = Math.floor(Math.random() * 3) + 8; // 8-10 questions
      analysisData.push(
        {
          type: "positive" as const,
          title: "Excellent Discovery Questions",
          description: `Asked ${discoveryCount} targeted discovery questions covering all BANT criteria. Questions were open-ended and built naturally on prospect's responses.`
        },
        {
          type: "positive" as const,
          title: "Effective Objection Handling",
          description: "Prospect raised pricing concern. Addressed with specific ROI data and relevant case study. Successfully reframed objection as value conversation."
        },
        {
          type: "positive" as const,
          title: "Clear Call to Action",
          description: "Secured commitment with specific date and time (Tuesday 2 PM). Used assumptive close and sent calendar invite immediately. Also committed to sending case studies."
        },
        {
          type: "positive" as const,
          title: "Optimal Talk-Time Balance",
          description: `BDR spoke ${bdrTalkPercentage}% of the call, within the ideal 40-50% range. This allowed prospect to fully express needs and concerns.`
        }
      );
      recommendations.push(
        "Share this call recording in team meeting as example of best practices",
        "Document your discovery question sequence for team playbook",
        "Consider mentoring newer reps on your discovery and closing techniques",
        "Follow up with case studies within 2 hours while conversation is fresh"
      );
    } else if (insightType === "missing_follow_up") {
      analysisData.push(
        {
          type: "critical" as const,
          title: "No Clear Next Steps Established",
          description: "Call ended without scheduling a specific follow-up meeting or defining concrete next actions. Used vague language like 'I'll reach out' instead of securing commitment."
        },
        {
          type: "warning" as const,
          title: "Weak Close Technique",
          description: "Failed to use assumptive close or offer specific meeting times. Did not leverage calendar scheduling tool during the call."
        },
        {
          type: "info" as const,
          title: "Positive Engagement",
          description: "Despite weak close, prospect showed interest throughout the call with engaged responses and relevant questions."
        }
      );
      recommendations.push(
        "Always propose 2-3 specific meeting times before ending discovery calls",
        "Add calendar booking link to your email signature and share during calls",
        "Practice assumptive close: 'I'll send you a meeting invite for Tuesday at 2pm, does that work?'",
        "Follow up within 4 hours with specific meeting options and calendar link"
      );
    } else if (insightType === "poor_objection_handling") {
      analysisData.push(
        {
          type: "warning" as const,
          title: "Missed Objection Opportunity",
          description: "Prospect raised objection about existing vendor. Response focused on features rather than understanding root of satisfaction/dissatisfaction with current solution."
        },
        {
          type: "warning" as const,
          title: "Insufficient Discovery After Objection",
          description: "Objection was an opportunity to ask discovery questions ('What's working well?', 'What gaps exist?'). Instead, moved to feature pitch."
        },
        {
          type: "info" as const,
          title: "Discovery Foundation",
          description: "First half of call had good discovery with 5 questions asked. Build on this foundation when handling objections."
        }
      );
      recommendations.push(
        "When prospect mentions existing vendor, ask: 'What's working well?' and 'Where do you see gaps?'",
        "Review the 'Feel, Felt, Found' objection handling framework",
        "Use objections as discovery opportunities rather than rushing to counter",
        "Practice acknowledging objections before responding: 'I appreciate you sharing that...'"
      );
    } else if (insightType === "discovery_gap") {
      analysisData.push(
        {
          type: "warning" as const,
          title: "Incomplete Qualification",
          description: "Discovery questions focused heavily on technical requirements but missed business impact questions. Budget, timeline, and decision-making process not covered."
        },
        {
          type: "warning" as const,
          title: "Limited Pain Point Discovery",
          description: "Asked about current process but didn't dig into specific pain points, costs of current situation, or impact on business goals."
        },
        {
          type: "positive" as const,
          title: "Technical Discovery",
          description: "Strong technical questions about current tools and requirements. Good foundation for solution fit."
        }
      );
      recommendations.push(
        "Use the pain-impact-cost framework: What's broken? How does it impact you? What's the cost of not fixing it?",
        "Always cover BANT: Budget, Authority, Need, Timeline before proposing next steps",
        "Balance technical and business questions: For every technical question, ask one business impact question",
        "Document qualification gaps and address in follow-up conversation"
      );
    } else if (insightType === "next_steps_unclear") {
      analysisData.push(
        {
          type: "warning" as const,
          title: "Ambiguous Next Steps",
          description: "Agreed to 'follow up next week' but didn't establish specific day, time, or agenda. Prospect said 'send me information' without clarifying what information or purpose."
        },
        {
          type: "warning" as const,
          title: "No Mutual Action Plan",
          description: "Didn't establish what prospect would do after receiving information or who else should be involved in next conversation."
        },
        {
          type: "positive" as const,
          title: "Interest Confirmed",
          description: "Prospect expressed interest and willingness to continue conversation. Good foundation to build on."
        }
      );
      recommendations.push(
        "Propose specific next steps: 'I'll send you X by Y, and let's meet on Z at [time] to discuss'",
        "Confirm what prospect will review before next meeting and who should attend",
        "Send calendar invite immediately after the call with clear agenda",
        "Follow up email should include: What you're sending, when next meeting is, what to prepare"
      );
    } else {
      // Default analysis for call_quality_low
      analysisData.push(
        {
          type: "warning" as const,
          title: "Below Average Call Quality",
          description: `Overall call quality scored ${qualityScore}/100. Multiple areas need improvement including discovery, engagement, and closing.`
        },
        {
          type: "warning" as const,
          title: "Discovery and Engagement",
          description: `Limited discovery questions (${Math.floor(Math.random() * 3) + 2}) and high talk ratio (${bdrTalkPercentage}%) reduced opportunity for qualification.`
        },
        {
          type: "info" as const,
          title: "Opportunity for Growth",
          description: "This call represents a learning opportunity. Review recording and identify specific moments for improvement."
        }
      );
      recommendations.push(
        "Review this call recording with your manager to identify improvement areas",
        "Focus on discovery question technique - aim for 8-10 questions per call",
        "Practice the 40/60 talk-listen ratio in role-play sessions",
        "Always establish clear next steps before ending calls"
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
      qualityScore,
      confidence,
      processingDuration: 1500 + Math.floor(Math.random() * 3000), // 1.5-4.5 seconds for AI processing
      metadata: JSON.stringify({
        call_duration: callDetails.duration ?? 0,
        talk_to_listen_ratio: parseFloat(talkToListenRatio.toFixed(2)),
        bdr_talk_percentage: bdrTalkPercentage,
        prospect_talk_percentage: 100 - bdrTalkPercentage,
        question_count: Math.floor(Math.random() * 10) + 3,
        discovery_questions: Math.floor(Math.random() * 6) + 2,
        key_topics_covered: ["pricing", "features", "timeline"],
        has_transcript_data: hasTranscriptData,
        commitment_language_detected: insightType === "best_practice" || Math.random() > 0.6,
        objections_raised: insightType === "poor_objection_handling" ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2),
      }),
      dismissedAt: null,
      dismissedBy: null,
      createdAt: randomDate(thirtyDaysAgo, now),
    });
  }

  console.log(`✅ Created ${callsToAnalyze.length} call insights`);
}
