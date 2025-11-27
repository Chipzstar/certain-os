ALTER TABLE "certain-os_touchpoint_mapping" DROP CONSTRAINT "certain-os_touchpoint_mapping_accountId_certain-os_account_entity_id_fk";
--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" DROP CONSTRAINT "certain-os_touchpoint_mapping_prospectId_certain-os_prospect_id_fk";
--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" DROP CONSTRAINT "certain-os_touchpoint_mapping_createdBy_certain-os_user_id_fk";
--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingData" text;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_accountId_certain-os_account_entity_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."certain-os_account_entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_prospectId_certain-os_prospect_id_fk" FOREIGN KEY ("prospectId") REFERENCES "public"."certain-os_prospect"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_touchpoint_mapping" ADD CONSTRAINT "certain-os_touchpoint_mapping_createdBy_certain-os_user_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."certain-os_user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "prospect_team_email_unique_idx" ON "certain-os_prospect" USING btree ("teamId","email");--> statement-breakpoint
CREATE UNIQUE INDEX "mapping_team_identifier_unique_idx" ON "certain-os_touchpoint_mapping" USING btree ("teamId","identifier");--> statement-breakpoint
ALTER TABLE "certain-os_call" DROP COLUMN "accountName";