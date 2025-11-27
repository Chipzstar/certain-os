ALTER TABLE "certain-os_salesforce_note" DROP CONSTRAINT "certain-os_salesforce_note_teamId_certain-os_user_id_fk";
--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD COLUMN "noteLevel" text DEFAULT 'contact' NOT NULL;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "salesforce_note_id_idx" ON "certain-os_salesforce_note" USING btree ("salesforceNoteId");