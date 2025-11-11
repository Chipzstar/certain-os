CREATE TABLE "certain-os_salesforce_note" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"salesforceNoteId" text,
	"salesforceContactId" text,
	"salesforceAccountId" text,
	"noteType" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"relatedEntityId" text NOT NULL,
	"relatedEntityType" text NOT NULL,
	"llmProvider" text NOT NULL,
	"llmModel" text NOT NULL,
	"generationDuration" integer,
	"accountId" text,
	"prospectId" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"errorMessage" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"syncedAt" timestamp
);
--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_teamId_certain-os_user_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "salesforce_note_bdr_idx" ON "certain-os_salesforce_note" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "salesforce_note_team_idx" ON "certain-os_salesforce_note" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "salesforce_note_contact_idx" ON "certain-os_salesforce_note" USING btree ("salesforceContactId");--> statement-breakpoint
CREATE INDEX "salesforce_note_account_idx" ON "certain-os_salesforce_note" USING btree ("salesforceAccountId");--> statement-breakpoint
CREATE INDEX "salesforce_note_entity_idx" ON "certain-os_salesforce_note" USING btree ("relatedEntityId");--> statement-breakpoint
CREATE INDEX "salesforce_note_status_idx" ON "certain-os_salesforce_note" USING btree ("status");