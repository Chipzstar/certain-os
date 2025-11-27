CREATE TABLE "certain-os_account_entity" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"name" text NOT NULL,
	"domain" text,
	"salesforceAccountId" text,
	"salesloftAccountId" text,
	"industry" text,
	"website" text,
	"employeeCount" integer,
	"annualRevenue" integer,
	"location" text,
	"totalTouchpoints" integer DEFAULT 0 NOT NULL,
	"lastTouchedAt" timestamp,
	"engagementScore" real,
	"engagementTrend" text,
	"status" text DEFAULT 'active' NOT NULL,
	"salesforceData" text,
	"salesloftData" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_prospect" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"accountId" text,
	"email" text NOT NULL,
	"name" text,
	"firstName" text,
	"lastName" text,
	"salesforceContactId" text,
	"salesloftPersonId" text,
	"title" text,
	"phone" text,
	"mobilePhone" text,
	"totalTouchpoints" integer DEFAULT 0 NOT NULL,
	"lastTouchedAt" timestamp,
	"engagementScore" real,
	"responseRate" real,
	"averageResponseTime" integer,
	"meetingsScheduled" integer DEFAULT 0 NOT NULL,
	"meetingsAttended" integer DEFAULT 0 NOT NULL,
	"meetingsNoShow" integer DEFAULT 0 NOT NULL,
	"showUpRate" real,
	"status" text DEFAULT 'active' NOT NULL,
	"salesforceData" text,
	"salesloftData" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certain-os_touchpoint_mapping" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"identifier" text NOT NULL,
	"identifierType" text NOT NULL,
	"accountId" text,
	"prospectId" text,
	"source" text NOT NULL,
	"createdBy" text,
	"confidence" real,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "accountId" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "prospectId" text;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD COLUMN "accountId" text;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD COLUMN "prospectId" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "accountId" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "prospectId" text;--> statement-breakpoint
ALTER TABLE "certain-os_account_entity" ADD CONSTRAINT "certain-os_account_entity_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect" ADD CONSTRAINT "certain-os_prospect_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_prospect" ADD CONSTRAINT "certain-os_prospect_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_createdBy_certain-os_user_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."certain-os_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_team_idx" ON "certain-os_account_entity" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "account_domain_idx" ON "certain-os_account_entity" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "account_sf_idx" ON "certain-os_account_entity" USING btree ("salesforceAccountId");--> statement-breakpoint
CREATE INDEX "account_sl_idx" ON "certain-os_account_entity" USING btree ("salesloftAccountId");--> statement-breakpoint
CREATE INDEX "account_engagement_idx" ON "certain-os_account_entity" USING btree ("engagementScore");--> statement-breakpoint
CREATE INDEX "prospect_team_idx" ON "certain-os_prospect" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "prospect_account_idx" ON "certain-os_prospect" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "prospect_email_idx" ON "certain-os_prospect" USING btree ("email");--> statement-breakpoint
CREATE INDEX "prospect_sf_idx" ON "certain-os_prospect" USING btree ("salesforceContactId");--> statement-breakpoint
CREATE INDEX "prospect_sl_idx" ON "certain-os_prospect" USING btree ("salesloftPersonId");--> statement-breakpoint
CREATE INDEX "prospect_engagement_idx" ON "certain-os_prospect" USING btree ("engagementScore");--> statement-breakpoint
CREATE INDEX "mapping_team_idx" ON "certain-os_touchpoint_mapping" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "mapping_identifier_idx" ON "certain-os_touchpoint_mapping" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "mapping_account_idx" ON "certain-os_touchpoint_mapping" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "mapping_prospect_idx" ON "certain-os_touchpoint_mapping" USING btree ("prospectId");--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD CONSTRAINT "certain-os_call_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD CONSTRAINT "certain-os_call_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD CONSTRAINT "certain-os_email_conversation_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD CONSTRAINT "certain-os_email_conversation_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD CONSTRAINT "certain-os_meeting_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD CONSTRAINT "certain-os_meeting_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "call_account_idx" ON "certain-os_call" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "call_prospect_idx" ON "certain-os_call" USING btree ("prospectId");--> statement-breakpoint
CREATE INDEX "email_conversation_account_idx" ON "certain-os_email_conversation" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "email_conversation_prospect_idx" ON "certain-os_email_conversation" USING btree ("prospectId");--> statement-breakpoint
CREATE INDEX "meeting_account_idx" ON "certain-os_meeting" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "meeting_prospect_idx" ON "certain-os_meeting" USING btree ("prospectId");