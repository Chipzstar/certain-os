CREATE TABLE "certain-os_brief_preferences" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text,
	"teamId" text,
	"deliveryTimingMinutes" integer DEFAULT 60 NOT NULL,
	"enableSlackNotification" boolean DEFAULT true NOT NULL,
	"enableEmailNotification" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_draft_settings" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"bdrId" text,
	"enabled" boolean DEFAULT true NOT NULL,
	"autoSyncToGmail" boolean DEFAULT true NOT NULL,
	"sendSlackNotification" boolean DEFAULT true NOT NULL,
	"draftAfterIncomingEmail" boolean DEFAULT true NOT NULL,
	"draftAfterCall" boolean DEFAULT true NOT NULL,
	"draftAfterMeeting" boolean DEFAULT true NOT NULL,
	"minConfidenceForProspect" real DEFAULT 0.7 NOT NULL,
	"excludedIntents" text,
	"requireAccountMapping" boolean DEFAULT false,
	"writingStyleAnalyzed" boolean DEFAULT false,
	"writingStyleSampleCount" integer DEFAULT 0,
	"writingStyleUpdatedAt" timestamp,
	"writingStyleProfile" text,
	"draftDelayMinutes" integer DEFAULT 5,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_email_draft" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"triggeredBy" text NOT NULL,
	"triggeredByEntityId" text NOT NULL,
	"draftSubject" text NOT NULL,
	"draftBody" text NOT NULL,
	"draftBodyHtml" text,
	"recipientEmail" text NOT NULL,
	"recipientName" text,
	"threadId" text,
	"inReplyToMessageId" text,
	"generatedAt" timestamp DEFAULT now() NOT NULL,
	"model" text NOT NULL,
	"writingStyleVersion" text,
	"contextSources" text,
	"prompt" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"gmailDraftId" text,
	"gmailDraftUrl" text,
	"wasEdited" boolean DEFAULT false,
	"wasSent" boolean DEFAULT false,
	"sentAt" timestamp,
	"feedbackRating" integer,
	"feedbackComment" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"accountId" text,
	"prospectId" text
);
--> statement-breakpoint
CREATE TABLE "certain-os_prospect_detection_log" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"messageId" text NOT NULL,
	"conversationId" text,
	"senderEmail" text NOT NULL,
	"subject" text NOT NULL,
	"isProspect" boolean NOT NULL,
	"confidence" real NOT NULL,
	"reasoning" text NOT NULL,
	"detectedCategory" text NOT NULL,
	"keyIndicators" text,
	"shouldDraft" boolean NOT NULL,
	"draftId" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certain-os_meeting_brief" ADD COLUMN "painPoints" text;--> statement-breakpoint
ALTER TABLE "certain-os_brief_preferences" ADD CONSTRAINT "certain-os_brief_preferences_userId_certain-os_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_brief_preferences" ADD CONSTRAINT "certain-os_brief_preferences_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_draft_settings" ADD CONSTRAINT "certain-os_draft_settings_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_draft_settings" ADD CONSTRAINT "certain-os_draft_settings_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_draft" ADD CONSTRAINT "certain-os_email_draft_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_draft" ADD CONSTRAINT "certain-os_email_draft_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_draft" ADD CONSTRAINT "certain-os_email_draft_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_draft" ADD CONSTRAINT "certain-os_email_draft_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect_detection_log" ADD CONSTRAINT "certain-os_prospect_detection_log_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect_detection_log" ADD CONSTRAINT "certain-os_prospect_detection_log_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect_detection_log" ADD CONSTRAINT "certain-os_prospect_detection_log_conversationId_certain-os_email_conversation_id_fk" FOREIGN KEY ("conversationId") REFERENCES "public"."certain-os_email_conversation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect_detection_log" ADD CONSTRAINT "certain-os_prospect_detection_log_draftId_certain-os_email_draft_id_fk" FOREIGN KEY ("draftId") REFERENCES "public"."certain-os_email_draft"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "brief_preferences_user_idx" ON "certain-os_brief_preferences" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "brief_preferences_team_idx" ON "certain-os_brief_preferences" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "draft_settings_team_idx" ON "certain-os_draft_settings" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "draft_settings_bdr_idx" ON "certain-os_draft_settings" USING btree ("bdrId");--> statement-breakpoint
CREATE UNIQUE INDEX "draft_settings_team_bdr_unique_idx" ON "certain-os_draft_settings" USING btree ("teamId","bdrId");--> statement-breakpoint
CREATE INDEX "email_draft_bdr_idx" ON "certain-os_email_draft" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "email_draft_team_idx" ON "certain-os_email_draft" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "email_draft_triggered_by_idx" ON "certain-os_email_draft" USING btree ("triggeredBy");--> statement-breakpoint
CREATE INDEX "email_draft_triggered_by_entity_idx" ON "certain-os_email_draft" USING btree ("triggeredByEntityId");--> statement-breakpoint
CREATE INDEX "email_draft_status_idx" ON "certain-os_email_draft" USING btree ("status");--> statement-breakpoint
CREATE INDEX "email_draft_recipient_idx" ON "certain-os_email_draft" USING btree ("recipientEmail");--> statement-breakpoint
CREATE INDEX "email_draft_account_idx" ON "certain-os_email_draft" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "email_draft_prospect_idx" ON "certain-os_email_draft" USING btree ("prospectId");--> statement-breakpoint
CREATE INDEX "email_draft_created_idx" ON "certain-os_email_draft" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "prospect_detection_bdr_idx" ON "certain-os_prospect_detection_log" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "prospect_detection_team_idx" ON "certain-os_prospect_detection_log" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "prospect_detection_message_idx" ON "certain-os_prospect_detection_log" USING btree ("messageId");--> statement-breakpoint
CREATE INDEX "prospect_detection_conversation_idx" ON "certain-os_prospect_detection_log" USING btree ("conversationId");--> statement-breakpoint
CREATE INDEX "prospect_detection_category_idx" ON "certain-os_prospect_detection_log" USING btree ("detectedCategory");--> statement-breakpoint
CREATE INDEX "prospect_detection_created_idx" ON "certain-os_prospect_detection_log" USING btree ("createdAt");