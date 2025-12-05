// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import { index, uniqueIndex, pgTableCreator, timestamp, text, boolean, integer, real } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `certain-os_${name}`);

// Better Auth tables
export const user = createTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  role: text("role"),
  banned: boolean("banned"),
  banReason: text("banReason"),
  banExpires: timestamp("banExpires"),
  onboardingCompleted: boolean("onboardingCompleted").notNull().default(false),
  metadata: text("metadata"), // JSON: {salesforce_user_id, slack_user_id}
});

export const session = createTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonatedBy"),
});

export const account = createTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const verification = createTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Teams table
export const team = createTable("team", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status", { enum: ["active", "inactive", "archived"] }).notNull().default("active"),
  managerId: text("managerId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  salesMethodology: text("salesMethodology"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Team members table
export const teamMember = createTable("team_member", {
  id: text("id").primaryKey(),
  teamId: text("teamId")
    .notNull()
    .references(() => team.id, { onDelete: "cascade" }),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["bdr", "bdm"] }).notNull().default("bdr"),
  joinedAt: timestamp("joinedAt").notNull().defaultNow(),
});

// Team invites table
export const teamInvite = createTable("team_invite", {
  id: text("id").primaryKey(),
  teamId: text("teamId")
    .notNull()
    .references(() => team.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  token: text("token").notNull().unique(), // Magic link token
  role: text("role", { enum: ["bdr", "bdm"] }).notNull().default("bdr"),
  invitedBy: text("invitedBy")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  status: text("status", { enum: ["pending", "accepted", "rejected"] }).notNull().default("pending"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Account entities (unified accounts from Salesforce/Salesloft)
export const accountEntity = createTable("account_entity", {
  id: text("id").primaryKey(),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Account identifiers
  name: text("name").notNull(),
  domain: text("domain"), // Primary email domain for auto-mapping

  // External IDs
  salesforceAccountId: text("salesforceAccountId"),
  salesloftAccountId: text("salesloftAccountId"),

  // Lightweight metadata
  industry: text("industry"),
  website: text("website"),
  imageUrl: text("imageUrl"), // Favicon/logo URL for account
  employeeCount: integer("employeeCount"),
  annualRevenue: integer("annualRevenue"),
  location: text("location"),

  // Engagement metrics
  totalTouchpoints: integer("totalTouchpoints").notNull().default(0),
  lastTouchedAt: timestamp("lastTouchedAt"),
  engagementScore: real("engagementScore"), // 0-100
  engagementTrend: text("engagementTrend", { enum: ["increasing", "steady", "decreasing"] }),

  // Status
  status: text("status", { enum: ["active", "inactive", "archived"] }).notNull().default("active"),

  // Full Salesforce/Salesloft data (on-demand)
  salesforceData: text("salesforceData"), // JSON: fetched on-demand
  salesloftData: text("salesloftData"), // JSON: fetched on-demand

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("account_team_idx").on(t.teamId),
  index("account_domain_idx").on(t.domain),
  index("account_sf_idx").on(t.salesforceAccountId),
  index("account_sl_idx").on(t.salesloftAccountId),
  index("account_engagement_idx").on(t.engagementScore),
  // Unique constraint: one Salesforce account per team
  uniqueIndex("account_team_sf_unique_idx").on(t.teamId, t.salesforceAccountId),
]);

// Prospects (unified contacts from Salesforce/Salesloft)
export const prospect = createTable("prospect", {
  id: text("id").primaryKey(),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),

  // Contact identifiers
  email: text("email").notNull(),
  name: text("name"),
  firstName: text("firstName"),
  lastName: text("lastName"),

  // External IDs
  salesforceContactId: text("salesforceContactId"),
  salesloftPersonId: text("salesloftPersonId"),

  // Contact details
  title: text("title"),
  phone: text("phone"),
  mobilePhone: text("mobilePhone"),

  // Engagement metrics
  totalTouchpoints: integer("totalTouchpoints").notNull().default(0),
  lastTouchedAt: timestamp("lastTouchedAt"),
  engagementScore: real("engagementScore"), // 0-100
  responseRate: real("responseRate"), // % of emails responded to
  averageResponseTime: integer("averageResponseTime"), // hours

  // Meeting behavior
  meetingsScheduled: integer("meetingsScheduled").notNull().default(0),
  meetingsAttended: integer("meetingsAttended").notNull().default(0),
  meetingsNoShow: integer("meetingsNoShow").notNull().default(0),
  showUpRate: real("showUpRate"), // %

  // Status
  status: text("status", { enum: ["active", "inactive", "archived"] }).notNull().default("active"),

  // Full data (on-demand)
  salesforceData: text("salesforceData"),
  salesloftData: text("salesloftData"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("prospect_team_idx").on(t.teamId),
  index("prospect_account_idx").on(t.accountId),
  index("prospect_email_idx").on(t.email),
  index("prospect_sf_idx").on(t.salesforceContactId),
  index("prospect_sl_idx").on(t.salesloftPersonId),
  index("prospect_engagement_idx").on(t.engagementScore),
  // Unique constraint: one email per team
  uniqueIndex("prospect_team_email_unique_idx").on(t.teamId, t.email),
  // Unique constraint: one Salesforce contact per team
  uniqueIndex("prospect_team_sf_unique_idx").on(t.teamId, t.salesforceContactId),
]);

// Touchpoint mapping overrides (manual account/prospect mapping)
export const touchpointMapping = createTable("touchpoint_mapping", {
  id: text("id").primaryKey(),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Email domain or contact email
  identifier: text("identifier").notNull(), // domain or email
  identifierType: text("identifierType", { enum: ["domain", "email"] }).notNull(),

  // Manual mapping
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),

  // Override metadata
  source: text("source", { enum: ["auto", "manual"] }).notNull(),
  createdBy: text("createdBy").references(() => user.id, { onDelete: "set null" }),
  confidence: real("confidence"), // 0-1 for auto mappings

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("mapping_team_idx").on(t.teamId),
  index("mapping_identifier_idx").on(t.identifier),
  index("mapping_account_idx").on(t.accountId),
  index("mapping_prospect_idx").on(t.prospectId),
  uniqueIndex("mapping_team_identifier_unique_idx").on(t.teamId, t.identifier),
]);

// OAuth Integration Credentials (encrypted at rest)
export const integrationCredential = createTable("integration_credential", {
  id: text("id").primaryKey(),

  // Ownership
  userId: text("userId").references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").references(() => team.id, { onDelete: "cascade" }),
  companyId: text("companyId"),

  // Integration details
  provider: text("provider", { enum: ["gmail", "calendar", "salesforce", "slack", "hubspot", "zoom", "tableau", "salesloft", "linkedin"] }).notNull(),
  scope: text("scope", { enum: ["user", "team", "company"] }).notNull(),

  // Encrypted tokens
  encryptedAccessToken: text("encryptedAccessToken").notNull(),
  encryptedRefreshToken: text("encryptedRefreshToken"),
  tokenExpiresAt: timestamp("tokenExpiresAt"),
  scopes: text("scopes"), // JSON array of granted scopes

  // Recall.ai Calendar V2 integration
  recallCalendarId: text("recallCalendarId"), // Recall.ai calendar ID when connected for recording

  // Status and metadata
  status: text("status", { enum: ["active", "inactive", "expired", "revoked", "error"] }).notNull().default("active"),
  lastSyncedAt: timestamp("lastSyncedAt"),
  lastRefreshed: timestamp("lastRefreshed"),
  metadata: text("metadata"), // JSON: provider-specific data (instance URL, workspace ID, etc.)

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Meetings data (from Google Calendar)
export const meeting = createTable("meeting", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  externalId: text("externalId").notNull().unique(), // Google Calendar event ID
  title: text("title").notNull(),
  description: text("description"),

  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime").notNull(),
  timezone: text("timezone"),

  attendees: text("attendees"), // JSON array: [{email, name, responseStatus}]
  organizer: text("organizer"), // JSON: {email, name}

  meetingType: text("meetingType", { enum: ["discovery", "demo", "follow-up", "check-in"] }),
  meetingLink: text("meetingLink"),
  location: text("location"),

  status: text("status", { enum: ["scheduled", "in-progress", "completed", "cancelled", "no-show"] }).notNull().default("scheduled"),

  // AI-generated fields
  aiSummary: text("aiSummary"),
  aiActionItems: text("aiActionItems"), // JSON array
  sentiment: text("sentiment", { enum: ["positive", "neutral", "negative"] }),

  // New meeting tracking fields
  booked: timestamp("booked"), // When the meeting was originally booked/scheduled
  alerts: text("alerts"), // JSON array: [{type, severity, message, createdAt}]
  probability: real("probability").default(50), // Show-up probability (0-100)
  probabilityDrivers: text("probabilityDrivers"), // JSON: detailed breakdown with scoring factors, touchpoint counts, engagement trends
  suggestedActions: text("suggestedActions"), // JSON array: [{action, priority, dueDate?}]

  // Account/Prospect mapping
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),

  // Recall.ai recording fields
  recallBotId: text("recallBotId"),
  recordingStatus: text("recordingStatus", {
    enum: ["idle", "scheduled", "joining", "recording", "processing", "completed", "failed"]
  }).default("idle"),
  recordingUrl: text("recordingUrl"),
  recordingData: text("recordingData"), /* Example: {
    "recording_id": "rec123",
    "bot_id": "bot456",
    "video_url": "https://...",
    "audio_url": "https://...",
    "fetched_at": "2025-11-05T10:30:00Z",
    "format_version": "recall_ai_v1"
  }*/
  transcriptUrl: text("transcriptUrl"),
  transcriptData: text("transcriptData"), /* Example: {
    "transcript_id": "abc123",
    "bot_id": "bot456",
    "segment_count": 14,
    "word_count": 3247,
    "fetched_at": "2025-11-05T10:30:00Z",
    "format_version": "recall_ai_v1"
  }*/
  hasRecording: boolean("hasRecording").notNull().default(false),
  recordingStartedAt: timestamp("recordingStartedAt"),
  recordingCompletedAt: timestamp("recordingCompletedAt"),
  recordingDuration: integer("recordingDuration"), // seconds
  recordingError: text("recordingError"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("meeting_bdr_idx").on(t.bdrId),
  index("meeting_team_idx").on(t.teamId),
  index("meeting_external_idx").on(t.externalId),
  index("meeting_start_time_idx").on(t.startTime),
  index("meeting_booked_idx").on(t.booked),
  index("meeting_probability_idx").on(t.probability),
  index("meeting_recall_bot_idx").on(t.recallBotId),
  index("meeting_recording_status_idx").on(t.recordingStatus),
  index("meeting_account_idx").on(t.accountId),
  index("meeting_prospect_idx").on(t.prospectId),
]);

// Meeting feedback (discovery calls, demos, etc.)
export const meetingFeedback = createTable("meeting_feedback", {
  id: text("id").primaryKey(),
  meetingId: text("meetingId").notNull().references(() => meeting.id, { onDelete: "cascade" }),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),

  // Agent run tracking
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),

  // Qualification data
  prospectQualification: text("prospectQualification", { enum: ["qualified", "not-qualified", "needs-nurture"] }),
  painPoints: text("painPoints"), // JSON array
  budget: text("budget"),
  budgetRange: text("budgetRange"), // '$10k-$50k', '$50k-$100k', etc.
  timeline: text("timeline"),
  decisionMakers: text("decisionMakers"), // JSON array
  nextSteps: text("nextSteps"),

  // Sentiment and scoring
  sentiment: text("sentiment", { enum: ["very positive", "positive", "neutral", "negative", "very negative"] }),
  qualificationScore: integer("qualificationScore"), // 0-100

  // AI insights
  aiInsights: text("aiInsights"),
  keyQuotes: text("keyQuotes"), // JSON array
  outstandingQuestions: text("outstandingQuestions"), // JSON array of unanswered questions
  whatWentWell: text("whatWentWell"), // JSON array - positive moments/achievements
  areasForImprovement: text("areasForImprovement"), // JSON array - coaching improvements
  futureTopics: text("futureTopics"), // JSON array - future topics & timeline

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("meeting_feedback_agent_run_idx").on(t.agentRunId),
]);

// Calls data (from Salesforce, synced from Salesloft)
export const call = createTable("call", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // External IDs
  salesforceId: text("salesforceId"), // Salesforce Task/Activity ID (nullable)
  salesloftId: text("salesloftId"), // Salesloft call ID (if available in SF metadata)
  salesloftCallDataRecordId: text("salesloftCallDataRecordId"), // Salesloft call data record ID
  salesloftConversationId: text("salesloftConversationId"), // Salesloft conversation ID (for accessing recordings, transcripts, AI intelligence)

  // Contact information
  contactEmail: text("contactEmail"),
  contactName: text("contactName"),
  contactPhone: text("contactPhone"),
  salesloftConversationUrl: text("salesloftConversationUrl"), // Direct link to Salesloft conversation intelligence page

  // Call details
  direction: text("direction", { enum: ["inbound", "outbound"] }).notNull(),
  disposition: text("disposition", { enum: ["connected", "voicemail", "no-answer", "busy", "wrong-number"] }),
  duration: integer("duration"), // seconds
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime"),

  // Content
  subject: text("subject"),
  description: text("description"), // Call notes from Salesforce
  recordingUrl: text("recordingUrl"),
  transcriptUrl: text("transcriptUrl"),
  transcriptData: text("transcriptData"), /* Example: {
    "transcript_id": "6f471b56-064d-4373-8374-337108247662",
    "conversation_id": "782b0a60-60a4-45f0-bf75-ec548829a2d4",
    "language_code": "en-US",
    "sentence_count": 150,
    "word_count": 3247,
    "fetched_at": "2025-11-18T11:30:44.703Z",
    "format_version": "salesloft_v1"
  }*/

  // Outcomes and classification
  callOutcome: text("callOutcome", { enum: ["meeting-scheduled", "follow-up-needed", "not-interested", "qualified", "objection"] }),
  callPurpose: text("callPurpose", { enum: ["cold-call", "follow-up", "demo", "discovery"] }),

  // AI analysis
  aiSummary: text("aiSummary"),
  sentiment: text("sentiment", { enum: ["positive", "neutral", "negative"] }),
  keyTopics: text("keyTopics"), // JSON array
  talkTime: integer("talkTime"), // BDR talk time in seconds
  listenTime: integer("listenTime"), // Prospect talk time in seconds

  // Salesloft conversation intelligence (from extensive conversation endpoint)
  speakers: text("speakers"), // JSON: [{id, full_name, email, is_internal, percent_talk_time, talk_time}, ...]
  painPoints: text("painPoints"), // JSON: [{category, mentions_count, summary, mentions: [{recording_attendee_id, start_time}, ...]}, ...]
  salesloftAiSummary: text("salesloftAiSummary"), // AI-generated summary from Salesloft Conversation Intelligence
  actionItems: text("actionItems"), // JSON: [{id, original_text, edited_text, created_at, updated_at}, ...]

  // Salesforce metadata
  salesforceData: text("salesforceData"), // JSON: full SF data for reference

  // Account/Prospect mapping
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),

  // Polling metadata
  salesloftSyncedAt: timestamp("salesloftSyncedAt"), // When fetched from Salesloft API
  aiProcessedAt: timestamp("aiProcessedAt"), // When AI analysis completed

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("call_bdr_idx").on(t.bdrId),
  index("call_team_idx").on(t.teamId),
  index("call_salesforce_idx").on(t.salesforceId),
  index("call_salesloft_idx").on(t.salesloftId),
  index("call_salesloft_cdr_idx").on(t.salesloftCallDataRecordId),
  index("call_salesloft_conversation_idx").on(t.salesloftConversationId),
  index("call_start_time_idx").on(t.startTime),
  index("call_account_idx").on(t.accountId),
  index("call_prospect_idx").on(t.prospectId),
  uniqueIndex("call_salesloft_id_unique").on(t.salesloftId).where(sql`"salesloftId" IS NOT NULL`),
  uniqueIndex("call_salesloft_cdr_id_unique").on(t.salesloftCallDataRecordId).where(sql`"salesloftCallDataRecordId" IS NOT NULL`),
  uniqueIndex("call_salesloft_conversation_id_unique").on(t.salesloftConversationId).where(sql`"salesloftConversationId" IS NOT NULL`),
]);

// Email conversations (from Gmail)
export const emailConversation = createTable("email_conversation", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  threadId: text("threadId").notNull().unique(), // Gmail thread ID
  subject: text("subject").notNull(),

  lastMessageAt: timestamp("lastMessageAt").notNull(),
  messageCount: integer("messageCount").notNull().default(1),
  participants: text("participants"), // JSON array of email addresses

  status: text("status", { enum: ["active", "archived", "snoozed"] }).notNull().default("active"),
  labels: text("labels"), // JSON array of Gmail labels

  // Conversation-level AI analysis (from latest message)
  latestIntent: text("latestIntent", {
    enum: ["interested", "question", "reschedule", "not-interested", "out-of-office", "neutral-reply", "unclear"]
  }),
  latestSentiment: text("latestSentiment", {
    enum: ["positive", "neutral", "negative"]
  }),
  latestUrgency: text("latestUrgency", {
    enum: ["high", "medium", "low"]
  }),

  // Account/Prospect mapping
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("email_conversation_bdr_idx").on(t.bdrId),
  index("email_conversation_team_idx").on(t.teamId),
  index("email_conversation_thread_idx").on(t.threadId),
  index("email_conversation_last_message_idx").on(t.lastMessageAt),
  index("email_conversation_account_idx").on(t.accountId),
  index("email_conversation_prospect_idx").on(t.prospectId),
]);

// Individual email messages
export const emailMessage = createTable("email_message", {
  id: text("id").primaryKey(),
  conversationId: text("conversationId")
    .notNull()
    .references(() => emailConversation.id, { onDelete: "cascade" }),

  messageId: text("messageId").notNull().unique(), // Gmail message ID
  from: text("from").notNull(),
  to: text("to").notNull(), // JSON array
  cc: text("cc"), // JSON array
  bcc: text("bcc"), // JSON array

  subject: text("subject").notNull(),
  body: text("body").notNull(),
  bodyHtml: text("bodyHtml"),
  snippet: text("snippet"),

  receivedAt: timestamp("receivedAt").notNull(),
  isRead: boolean("isRead").notNull().default(false),
  direction: text("direction", { enum: ["sent", "received"] }).notNull(),

  // AI classification
  intent: text("intent", { enum: ["interested", "question", "reschedule", "not-interested", "out-of-office", "neutral-reply", "unclear"] }),
  intentConfidence: real("intentConfidence"), // 0-1
  sentiment: text("sentiment", { enum: ["positive", "neutral", "negative"] }),
  urgency: text("urgency", { enum: ["high", "medium", "low"] }),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("email_message_conversation_idx").on(t.conversationId),
  index("email_message_id_idx").on(t.messageId),
  index("email_message_received_idx").on(t.receivedAt),
]);

// Email insights (AI-generated)
export const emailInsight = createTable("email_insight", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  insightType: text("insightType", {
    enum: [
      "response_time_slow",
      "engagement_spike",
      "hot_lead",
      "follow_up_needed",
      "competitor_mentioned",
      "pricing_question",
      "decision_maker_engaged"
    ]
  }).notNull(),

  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: ["info", "warning", "critical"] }).notNull(),
  actionable: boolean("actionable").notNull().default(false),

  relatedEntityId: text("relatedEntityId"), // email_id, conversation_id, contact_id
  relatedEntityType: text("relatedEntityType", { enum: ["email", "conversation", "contact"] }),

  metadata: text("metadata"), // JSON: additional context

  dismissedAt: timestamp("dismissedAt"),
  dismissedBy: text("dismissedBy").references(() => user.id),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

// Call insights (AI-generated)
export const callInsight = createTable("call_insight", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Agent run tracking
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),

  insightType: text("insightType", {
    enum: [
      "low_question_count",
      "missing_follow_up",
      "high_talk_ratio",
      "poor_objection_handling",
      "best_practice",
      "call_quality_low",
      "discovery_gap",
      "next_steps_unclear"
    ]
  }).notNull(),

  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: ["info", "warning", "critical"] }).notNull(),
  priority: text("priority", { enum: ["low", "medium", "high", "best-practice"] }).notNull(),
  actionable: boolean("actionable").notNull().default(false),

  // Related call
  callId: text("callId").notNull().references(() => call.id, { onDelete: "cascade" }),

  // Detailed analysis data (JSON)
  analysisData: text("analysisData"), // JSON: [{type, title, description}, ...]
  recommendations: text("recommendations"), // JSON: string array

  metadata: text("metadata"), // JSON: additional context (call duration, key metrics, etc.)

  // AI analysis metadata
  confidence: real("confidence"), // AI confidence score (0-1)
  processingDuration: integer("processingDuration"), // Milliseconds for AI analysis
  qualityScore: integer("qualityScore"), // 0-100 for Cold Call Quality KPI

  dismissedAt: timestamp("dismissedAt"),
  dismissedBy: text("dismissedBy").references(() => user.id),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("call_insight_bdr_idx").on(t.bdrId),
  index("call_insight_team_idx").on(t.teamId),
  index("call_insight_call_idx").on(t.callId),
  index("call_insight_created_idx").on(t.createdAt),
  index("call_insight_agent_run_idx").on(t.agentRunId),
]);

// BDR performance metrics (aggregated daily)
export const performanceMetric = createTable("performance_metric", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  date: timestamp("date").notNull(),

  // Email metrics
  emailsSent: integer("emailsSent").notNull().default(0),
  emailsReceived: integer("emailsReceived").notNull().default(0),
  emailResponseRate: real("emailResponseRate"), // percentage
  avgEmailResponseTime: integer("avgEmailResponseTime"), // hours

  // Meeting metrics
  meetingsScheduled: integer("meetingsScheduled").notNull().default(0),
  meetingsCompleted: integer("meetingsCompleted").notNull().default(0),
  meetingNoShows: integer("meetingNoShows").notNull().default(0),
  meetingConversionRate: real("meetingConversionRate"), // scheduled -> completed %

  // Call metrics
  callsMade: integer("callsMade").notNull().default(0),
  callsConnected: integer("callsConnected").notNull().default(0),
  callsVoicemail: integer("callsVoicemail").notNull().default(0),
  callsNoAnswer: integer("callsNoAnswer").notNull().default(0),
  averageCallDuration: integer("averageCallDuration"), // seconds
  callConnectRate: real("callConnectRate"), // percentage
  talkToListenRatio: real("talkToListenRatio"), // ideal is ~40:60

  // Conversion metrics
  leadsGenerated: integer("leadsGenerated").notNull().default(0),
  leadsQualified: integer("leadsQualified").notNull().default(0),
  opportunitiesCreated: integer("opportunitiesCreated").notNull().default(0),
  pipelineValue: integer("pipelineValue"), // in cents

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// CRM actions log (tasks, notes, stage updates)
export const crmAction = createTable("crm_action", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId")
    .notNull()
    .references(() => team.id, { onDelete: "cascade" }),

  // Agent run tracking
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),

  // Trigger context
  triggerType: text("triggerType", { enum: ["email", "call", "meeting"] }).notNull(),
  triggerId: text("triggerId").notNull(),
  triggerDate: timestamp("triggerDate").notNull(),

  // Contact metadata
  contactEmail: text("contactEmail"),
  contactName: text("contactName"),
  contactExternalId: text("contactExternalId"),

  // CRM target system
  crmSystem: text("crmSystem", { enum: ["salesforce", "salesloft"] }).notNull(),

  // Task actions
  taskCreated: boolean("taskCreated").notNull().default(false),
  taskId: text("taskId"),
  taskSubject: text("taskSubject"),
  taskPriority: text("taskPriority"),
  taskDueDate: timestamp("taskDueDate"),

  // Note actions
  noteCreated: boolean("noteCreated").notNull().default(false),
  noteId: text("noteId"),
  notePreview: text("notePreview"),

  // Stage updates
  stageUpdated: boolean("stageUpdated").notNull().default(false),
  previousStage: text("previousStage", { enum: ["prospecting", "qualified", "engaged", "demo-scheduled", "disqualified"] }),
  newStage: text("newStage", { enum: ["prospecting", "qualified", "engaged", "demo-scheduled", "disqualified"] }),
  stageUpdateReason: text("stageUpdateReason"),

  // AI metadata
  intentDetected: text("intentDetected"),
  confidenceScore: real("confidenceScore"),
  aiReasoning: text("aiReasoning"),

  // Processing metadata
  processedAt: timestamp("processedAt").notNull().defaultNow(),
  processingTimeMs: integer("processingTimeMs").notNull().default(0),
  errorMessage: text("errorMessage"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("crm_action_bdr_idx").on(t.bdrId),
  index("crm_action_team_idx").on(t.teamId),
  index("crm_action_trigger_idx").on(t.triggerType, t.triggerId),
  index("crm_action_date_idx").on(t.triggerDate),
  index("crm_action_contact_email_idx").on(t.contactEmail),
  index("crm_action_agent_run_idx").on(t.agentRunId),
]);

// Slack messages sent by BDMs to BDRs (or automated by AI system)
export const slackMessage = createTable("slack_message", {
  id: text("id").primaryKey(),

  // Sender and recipient (sentByBdmId nullable for automated messages)
  sentByBdmId: text("sentByBdmId").references(() => user.id, { onDelete: "cascade" }),
  sentToBdrId: text("sentToBdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Agent run tracking
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),

  // Slack metadata
  slackMessageId: text("slackMessageId"), // Slack message timestamp
  slackChannelId: text("slackChannelId"), // DM channel ID
  slackWorkspaceId: text("slackWorkspaceId").notNull(),

  // Message content
  messageType: text("messageType", { enum: ["insight", "action", "alert", "feedback"] }).notNull(),
  title: text("title"),
  content: text("content").notNull(),

  // Related entities
  relatedEntityId: text("relatedEntityId"), // email_id, meeting_id, call_id, insight_id
  relatedEntityType: text("relatedEntityType", { enum: ["email", "meeting", "call", "insight"] }),

  // Status
  status: text("status", { enum: ["sent", "delivered", "read", "failed"] }).notNull().default("sent"),
  sentAt: timestamp("sentAt").notNull(),
  deliveredAt: timestamp("deliveredAt"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("slack_message_agent_run_idx").on(t.agentRunId),
]);

// Meeting briefs (AI-generated prospect research briefs sent to BDRs)
export const meetingBrief = createTable("meeting_brief", {
  id: text("id").primaryKey(),
  meetingId: text("meetingId").notNull().references(() => meeting.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Brief content
  content: text("content").notNull(), // Generated brief text (250-300 words)
  researchData: text("researchData"), // JSON: research results, sources, timestamps
  painPoints: text("painPoints"), // JSON: [{category, source, description, confidence}]

  // Status
  status: text("status", { enum: ["generated", "sent", "failed"] }).notNull().default("generated"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("meeting_brief_meeting_idx").on(t.meetingId),
  index("meeting_brief_team_idx").on(t.teamId),
  index("meeting_brief_status_idx").on(t.status),
]);

// Brief preferences (user/team preferences for meeting brief delivery)
export const briefPreferences = createTable("brief_preferences", {
  id: text("id").primaryKey(),
  userId: text("userId").references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").references(() => team.id, { onDelete: "cascade" }),

  // Timing configuration (minutes before meeting)
  deliveryTimingMinutes: integer("deliveryTimingMinutes").notNull().default(60), // 10-120 minutes

  // Notification preferences
  enableSlackNotification: boolean("enableSlackNotification").notNull().default(true),
  enableEmailNotification: boolean("enableEmailNotification").notNull().default(false),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("brief_preferences_user_idx").on(t.userId),
  index("brief_preferences_team_idx").on(t.teamId),
]);

// Salesforce notes (audit log for AI-generated notes synced to Salesforce)
export const salesforceNote = createTable("salesforce_note", {
  id: text("id").primaryKey(),

  // Creator and team
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),

  // Agent run tracking
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),

  // Salesforce metadata
  salesforceNoteId: text("salesforceNoteId"), // ContentNote ID in Salesforce
  salesforceContactId: text("salesforceContactId"), // Contact it's linked to
  salesforceAccountId: text("salesforceAccountId"), // Account it's linked to

  // Note content and metadata
  noteType: text("noteType", { enum: ["meeting", "call", "email"] }).notNull(),
  noteLevel: text("noteLevel", { enum: ["contact", "account"] }).notNull().default("contact"),
  title: text("title").notNull(),
  content: text("content").notNull(), // The AI-generated note content

  // Related touchpoint
  relatedEntityId: text("relatedEntityId").notNull(), // meeting_id, call_id, email_message_id
  relatedEntityType: text("relatedEntityType", { enum: ["meeting", "call", "email"] }).notNull(),

  // AI generation metadata
  llmProvider: text("llmProvider", { enum: ["gemini", "openai"] }).notNull(), // Which LLM was used
  llmModel: text("llmModel").notNull(), // e.g., "gemini-2.5-flash", "gpt-4o-mini"
  generationDuration: integer("generationDuration"), // milliseconds

  // Account/Prospect mapping
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),

  // Status tracking
  status: text("status", { enum: ["pending", "created", "failed"] }).notNull().default("pending"),
  errorMessage: text("errorMessage"), // If failed

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  syncedAt: timestamp("syncedAt"), // When successfully created in Salesforce
}, (t) => [
  index("salesforce_note_bdr_idx").on(t.bdrId),
  index("salesforce_note_team_idx").on(t.teamId),
  index("salesforce_note_contact_idx").on(t.salesforceContactId),
  index("salesforce_note_account_idx").on(t.salesforceAccountId),
  index("salesforce_note_entity_idx").on(t.relatedEntityId),
  index("salesforce_note_status_idx").on(t.status),
  index("salesforce_note_agent_run_idx").on(t.agentRunId),
  uniqueIndex("salesforce_note_id_idx").on(t.salesforceNoteId)
]);

// Agent run history (audit and debugging)
export const agentRun = createTable("agent_run", {
  id: text("id").primaryKey(),

  // What was run
  agentType: text("agentType", { enum: ["email_sync", "meeting_sync", "call_sync", "salesforce_sync", "slack_bot"] }).notNull(),
  scope: text("scope", { enum: ["bdr", "team", "company"] }).notNull(),
  scopeId: text("scopeId"), // user_id, team_id, or company_id

  // Status
  status: text("status", { enum: ["running", "completed", "failed", "partial"] }).notNull(),
  startedAt: timestamp("startedAt").notNull(),
  completedAt: timestamp("completedAt"),

  // Results
  itemsProcessed: integer("itemsProcessed").notNull().default(0),
  itemsFailed: integer("itemsFailed").notNull().default(0),
  errorMessage: text("errorMessage"),
  metadata: text("metadata"), // JSON: run details, errors, etc.

  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("agent_run_type_idx").on(t.agentType),
  index("agent_run_scope_idx").on(t.scopeId),
  index("agent_run_started_idx").on(t.startedAt),
]);

// Generated reports (PDFs stored in GCS)
export const report = createTable("report", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").references(() => team.id, { onDelete: "cascade" }),

  reportName: text("reportName").notNull(),
  context: text("context", {
    enum: ["forecasts", "pipeline", "revenue", "home", "deals", "meetings", "calls", "emails"]
  }).notNull(),

  fileType: text("fileType", { enum: ["excel", "sheets", "pdf", "docs", "csv"] }).notNull(),
  gcsPath: text("gcsPath").notNull(), // GCS bucket path
  fileSize: integer("fileSize"), // bytes

  status: text("status", { enum: ["generating", "completed", "failed", "archived"] }).notNull().default("generating"),
  errorMessage: text("errorMessage"),

  promptUsed: text("promptUsed"), // The generation prompt

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("report_user_idx").on(t.userId),
  index("report_team_idx").on(t.teamId),
  index("report_context_idx").on(t.context),
  index("report_status_idx").on(t.status),
  index("report_created_idx").on(t.createdAt),
]);

// Email drafts (AI-generated follow-up emails)
export const emailDraft = createTable("email_draft", {
  id: text("id").primaryKey(),
  
  // Ownership
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),
  
  // Trigger context
  triggeredBy: text("triggeredBy", { enum: ["email", "call", "meeting"] }).notNull(),
  triggeredByEntityId: text("triggeredByEntityId").notNull(), // conversation_id, call_id, or meeting_id
  
  // Draft content
  draftSubject: text("draftSubject").notNull(),
  draftBody: text("draftBody").notNull(),
  draftBodyHtml: text("draftBodyHtml"),
  
  // Recipient and thread context
  recipientEmail: text("recipientEmail").notNull(),
  recipientName: text("recipientName"),
  threadId: text("threadId"), // Gmail thread ID for replies
  inReplyToMessageId: text("inReplyToMessageId"), // Gmail message ID for replies
  
  // Generation metadata
  generatedAt: timestamp("generatedAt").notNull().defaultNow(),
  model: text("model").notNull(), // 'gemini-2.5-flash-lite', etc.
  writingStyleVersion: text("writingStyleVersion"), // Version of analyzed writing style
  
  // Context used for generation
  contextSources: text("contextSources"), // JSON array: ['email_thread', 'salesforce_account', 'recent_calls']
  prompt: text("prompt"), // Full prompt for debugging/tuning
  
  // Status and actions
  status: text("status", { enum: ["pending", "synced_to_gmail", "sent", "archived", "deleted"] }).notNull().default("pending"),
  gmailDraftId: text("gmailDraftId"), // Gmail Draft ID after sync
  gmailDraftUrl: text("gmailDraftUrl"), // Direct link to draft in Gmail
  
  // BDR feedback
  wasEdited: boolean("wasEdited").default(false),
  wasSent: boolean("wasSent").default(false),
  sentAt: timestamp("sentAt"),
  feedbackRating: integer("feedbackRating"), // 1-5 stars (for tuning)
  feedbackComment: text("feedbackComment"),
  
  // Audit
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  
  // Relationships (properly reference account and prospect tables)
  accountId: text("accountId").references(() => accountEntity.id, { onDelete: "set null" }),
  prospectId: text("prospectId").references(() => prospect.id, { onDelete: "set null" }),
}, (t) => [
  index("email_draft_bdr_idx").on(t.bdrId),
  index("email_draft_team_idx").on(t.teamId),
  index("email_draft_triggered_by_idx").on(t.triggeredBy),
  index("email_draft_triggered_by_entity_idx").on(t.triggeredByEntityId),
  index("email_draft_status_idx").on(t.status),
  index("email_draft_recipient_idx").on(t.recipientEmail),
  index("email_draft_account_idx").on(t.accountId),
  index("email_draft_prospect_idx").on(t.prospectId),
  index("email_draft_created_idx").on(t.createdAt),
]);

// Draft settings (team-wide defaults and per-BDR overrides)
export const draftSettings = createTable("draft_settings", {
  id: text("id").primaryKey(),
  
  // Ownership (nullable bdrId for team-level defaults)
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),
  bdrId: text("bdrId").references(() => user.id, { onDelete: "cascade" }), // NULL = team default
  
  // Feature toggles
  enabled: boolean("enabled").notNull().default(true),
  autoSyncToGmail: boolean("autoSyncToGmail").notNull().default(true),
  sendSlackNotification: boolean("sendSlackNotification").notNull().default(true),
  
  // Trigger configuration
  draftAfterIncomingEmail: boolean("draftAfterIncomingEmail").notNull().default(true),
  draftAfterCall: boolean("draftAfterCall").notNull().default(true),
  draftAfterMeeting: boolean("draftAfterMeeting").notNull().default(true),
  
  // Filtering rules
  minConfidenceForProspect: real("minConfidenceForProspect").notNull().default(0.7), // 70% confidence
  excludedIntents: text("excludedIntents"), // JSON array: ['out-of-office', 'not-interested']
  requireAccountMapping: boolean("requireAccountMapping").default(false), // Only draft if mapped to CRM
  
  // Writing style settings
  writingStyleAnalyzed: boolean("writingStyleAnalyzed").default(false),
  writingStyleSampleCount: integer("writingStyleSampleCount").default(0), // Number of emails analyzed
  writingStyleUpdatedAt: timestamp("writingStyleUpdatedAt"),
  writingStyleProfile: text("writingStyleProfile"), // JSON: {tone, vocabulary, structure, etc.}
  
  // Timing
  draftDelayMinutes: integer("draftDelayMinutes").default(5), // Wait 5 minutes before drafting
  
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
}, (t) => [
  index("draft_settings_team_idx").on(t.teamId),
  index("draft_settings_bdr_idx").on(t.bdrId),
  uniqueIndex("draft_settings_team_bdr_unique_idx").on(t.teamId, t.bdrId),
]);

// Prospect detection log (audit trail for prospect classification)
export const prospectDetectionLog = createTable("prospect_detection_log", {
  id: text("id").primaryKey(),
  
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),
  
  // Email being analyzed
  messageId: text("messageId").notNull(), // Gmail message ID
  conversationId: text("conversationId").references(() => emailConversation.id, { onDelete: "set null" }),
  senderEmail: text("senderEmail").notNull(),
  subject: text("subject").notNull(),
  
  // Detection result
  isProspect: boolean("isProspect").notNull(),
  confidence: real("confidence").notNull(), // 0.0-1.0
  reasoning: text("reasoning").notNull(),
  detectedCategory: text("detectedCategory", { enum: ["prospect", "newsletter", "internal", "automated", "support"] }).notNull(),
  keyIndicators: text("keyIndicators"), // JSON array
  
  // Decision
  shouldDraft: boolean("shouldDraft").notNull(),
  draftId: text("draftId").references(() => emailDraft.id, { onDelete: "set null" }), // Link to created draft if shouldDraft=true
  
  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("prospect_detection_bdr_idx").on(t.bdrId),
  index("prospect_detection_team_idx").on(t.teamId),
  index("prospect_detection_message_idx").on(t.messageId),
  index("prospect_detection_conversation_idx").on(t.conversationId),
  index("prospect_detection_category_idx").on(t.detectedCategory),
  index("prospect_detection_created_idx").on(t.createdAt),
]);
