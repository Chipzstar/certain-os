CREATE TABLE "certain-os_agent_run" (
	"id" text PRIMARY KEY NOT NULL,
	"agentType" text NOT NULL,
	"scope" text NOT NULL,
	"scopeId" text,
	"status" text NOT NULL,
	"startedAt" timestamp NOT NULL,
	"completedAt" timestamp,
	"itemsProcessed" integer DEFAULT 0 NOT NULL,
	"itemsFailed" integer DEFAULT 0 NOT NULL,
	"errorMessage" text,
	"metadata" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_call" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"salesforceId" text NOT NULL,
	"salesloftId" text,
	"contactEmail" text,
	"contactName" text,
	"contactPhone" text,
	"accountName" text,
	"opportunityId" text,
	"direction" text NOT NULL,
	"disposition" text,
	"duration" integer,
	"startTime" timestamp NOT NULL,
	"endTime" timestamp,
	"subject" text,
	"description" text,
	"recordingUrl" text,
	"transcription" text,
	"callOutcome" text,
	"callPurpose" text,
	"aiSummary" text,
	"sentiment" text,
	"keyTopics" text,
	"talkTime" integer,
	"listenTime" integer,
	"salesforceData" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_call_salesforceId_unique" UNIQUE("salesforceId")
);
--> statement-breakpoint
CREATE TABLE "certain-os_email_conversation" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"threadId" text NOT NULL,
	"subject" text NOT NULL,
	"lastMessageAt" timestamp NOT NULL,
	"messageCount" integer DEFAULT 1 NOT NULL,
	"participants" text,
	"status" text DEFAULT 'active' NOT NULL,
	"labels" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_email_conversation_threadId_unique" UNIQUE("threadId")
);
--> statement-breakpoint
CREATE TABLE "certain-os_email_insight" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"insightType" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"severity" text NOT NULL,
	"actionable" boolean DEFAULT false NOT NULL,
	"relatedEntityId" text,
	"relatedEntityType" text,
	"metadata" text,
	"dismissedAt" timestamp,
	"dismissedBy" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_email_message" (
	"id" text PRIMARY KEY NOT NULL,
	"conversationId" text NOT NULL,
	"messageId" text NOT NULL,
	"from" text NOT NULL,
	"to" text NOT NULL,
	"cc" text,
	"bcc" text,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"bodyHtml" text,
	"snippet" text,
	"receivedAt" timestamp NOT NULL,
	"isRead" boolean DEFAULT false NOT NULL,
	"direction" text NOT NULL,
	"intent" text,
	"intentConfidence" real,
	"sentiment" text,
	"urgency" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_email_message_messageId_unique" UNIQUE("messageId")
);
--> statement-breakpoint
CREATE TABLE "certain-os_integration_credential" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text,
	"teamId" text,
	"companyId" text,
	"provider" text NOT NULL,
	"scope" text NOT NULL,
	"encryptedAccessToken" text NOT NULL,
	"encryptedRefreshToken" text,
	"tokenExpiresAt" timestamp,
	"scopes" text,
	"status" text DEFAULT 'active' NOT NULL,
	"lastSyncedAt" timestamp,
	"lastRefreshed" timestamp,
	"metadata" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_meeting" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"externalId" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"startTime" timestamp NOT NULL,
	"endTime" timestamp NOT NULL,
	"timezone" text,
	"attendees" text,
	"organizer" text,
	"meetingType" text,
	"meetingLink" text,
	"location" text,
	"status" text DEFAULT 'scheduled' NOT NULL,
	"aiSummary" text,
	"aiActionItems" text,
	"sentiment" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_meeting_externalId_unique" UNIQUE("externalId")
);
--> statement-breakpoint
CREATE TABLE "certain-os_meeting_feedback" (
	"id" text PRIMARY KEY NOT NULL,
	"meetingId" text NOT NULL,
	"bdrId" text NOT NULL,
	"prospectQualification" text,
	"painPoints" text,
	"budget" text,
	"budgetRange" text,
	"timeline" text,
	"decisionMakers" text,
	"nextSteps" text,
	"sentiment" text,
	"qualificationScore" integer,
	"aiInsights" text,
	"keyQuotes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_performance_metric" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"date" timestamp NOT NULL,
	"emailsSent" integer DEFAULT 0 NOT NULL,
	"emailsReceived" integer DEFAULT 0 NOT NULL,
	"emailResponseRate" real,
	"avgEmailResponseTime" integer,
	"meetingsScheduled" integer DEFAULT 0 NOT NULL,
	"meetingsCompleted" integer DEFAULT 0 NOT NULL,
	"meetingNoShows" integer DEFAULT 0 NOT NULL,
	"meetingConversionRate" real,
	"callsMade" integer DEFAULT 0 NOT NULL,
	"callsConnected" integer DEFAULT 0 NOT NULL,
	"callsVoicemail" integer DEFAULT 0 NOT NULL,
	"callsNoAnswer" integer DEFAULT 0 NOT NULL,
	"averageCallDuration" integer,
	"callConnectRate" real,
	"talkToListenRatio" real,
	"leadsGenerated" integer DEFAULT 0 NOT NULL,
	"leadsQualified" integer DEFAULT 0 NOT NULL,
	"opportunitiesCreated" integer DEFAULT 0 NOT NULL,
	"pipelineValue" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_slack_message" (
	"id" text PRIMARY KEY NOT NULL,
	"sentByBdmId" text NOT NULL,
	"sentToBdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"slackMessageId" text,
	"slackChannelId" text,
	"slackWorkspaceId" text NOT NULL,
	"messageType" text NOT NULL,
	"title" text,
	"content" text NOT NULL,
	"relatedEntityId" text,
	"relatedEntityType" text,
	"status" text DEFAULT 'sent' NOT NULL,
	"sentAt" timestamp NOT NULL,
	"deliveredAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_team" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"managerId" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_team_invite" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"email" text NOT NULL,
	"token" text NOT NULL,
	"invitedBy" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"expiresAt" timestamp NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_team_invite_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "certain-os_team_member" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"userId" text NOT NULL,
	"role" text DEFAULT 'bdr' NOT NULL,
	"joinedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "certain-os_post" CASCADE;--> statement-breakpoint
ALTER TABLE "certain-os_user" ADD COLUMN "metadata" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD CONSTRAINT "certain-os_call_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD CONSTRAINT "certain-os_call_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD CONSTRAINT "certain-os_email_conversation_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD CONSTRAINT "certain-os_email_conversation_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_insight" ADD CONSTRAINT "certain-os_email_insight_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_insight" ADD CONSTRAINT "certain-os_email_insight_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_insight" ADD CONSTRAINT "certain-os_email_insight_dismissedBy_certain-os_user_id_fk" FOREIGN KEY ("dismissedBy") REFERENCES "public"."certain-os_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_message" ADD CONSTRAINT "certain-os_email_message_conversationId_certain-os_email_conversation_id_fk" FOREIGN KEY ("conversationId") REFERENCES "public"."certain-os_email_conversation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_integration_credential" ADD CONSTRAINT "certain-os_integration_credential_userId_certain-os_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_integration_credential" ADD CONSTRAINT "certain-os_integration_credential_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD CONSTRAINT "certain-os_meeting_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD CONSTRAINT "certain-os_meeting_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_feedback" ADD CONSTRAINT "certain-os_meeting_feedback_meetingId_certain-os_meeting_id_fk" FOREIGN KEY ("meetingId") REFERENCES "public"."certain-os_meeting"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_feedback" ADD CONSTRAINT "certain-os_meeting_feedback_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_performance_metric" ADD CONSTRAINT "certain-os_performance_metric_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_performance_metric" ADD CONSTRAINT "certain-os_performance_metric_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_slack_message" ADD CONSTRAINT "certain-os_slack_message_sentByBdmId_certain-os_user_id_fk" FOREIGN KEY ("sentByBdmId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_slack_message" ADD CONSTRAINT "certain-os_slack_message_sentToBdrId_certain-os_user_id_fk" FOREIGN KEY ("sentToBdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_slack_message" ADD CONSTRAINT "certain-os_slack_message_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_team" ADD CONSTRAINT "certain-os_team_managerId_certain-os_user_id_fk" FOREIGN KEY ("managerId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_team_invite" ADD CONSTRAINT "certain-os_team_invite_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_team_invite" ADD CONSTRAINT "certain-os_team_invite_invitedBy_certain-os_user_id_fk" FOREIGN KEY ("invitedBy") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_team_member" ADD CONSTRAINT "certain-os_team_member_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_team_member" ADD CONSTRAINT "certain-os_team_member_userId_certain-os_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agent_run_type_idx" ON "certain-os_agent_run" USING btree ("agentType");--> statement-breakpoint
CREATE INDEX "agent_run_scope_idx" ON "certain-os_agent_run" USING btree ("scopeId");--> statement-breakpoint
CREATE INDEX "agent_run_started_idx" ON "certain-os_agent_run" USING btree ("startedAt");--> statement-breakpoint
CREATE INDEX "call_bdr_idx" ON "certain-os_call" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "call_team_idx" ON "certain-os_call" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "call_salesforce_idx" ON "certain-os_call" USING btree ("salesforceId");--> statement-breakpoint
CREATE INDEX "call_start_time_idx" ON "certain-os_call" USING btree ("startTime");--> statement-breakpoint
CREATE INDEX "email_conversation_bdr_idx" ON "certain-os_email_conversation" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "email_conversation_team_idx" ON "certain-os_email_conversation" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "email_conversation_thread_idx" ON "certain-os_email_conversation" USING btree ("threadId");--> statement-breakpoint
CREATE INDEX "email_conversation_last_message_idx" ON "certain-os_email_conversation" USING btree ("lastMessageAt");--> statement-breakpoint
CREATE INDEX "email_message_conversation_idx" ON "certain-os_email_message" USING btree ("conversationId");--> statement-breakpoint
CREATE INDEX "email_message_id_idx" ON "certain-os_email_message" USING btree ("messageId");--> statement-breakpoint
CREATE INDEX "email_message_received_idx" ON "certain-os_email_message" USING btree ("receivedAt");--> statement-breakpoint
CREATE INDEX "meeting_bdr_idx" ON "certain-os_meeting" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "meeting_team_idx" ON "certain-os_meeting" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "meeting_external_idx" ON "certain-os_meeting" USING btree ("externalId");--> statement-breakpoint
CREATE INDEX "meeting_start_time_idx" ON "certain-os_meeting" USING btree ("startTime");