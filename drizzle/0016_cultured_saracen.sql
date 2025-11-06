ALTER TABLE "certain-os_slack_message" ALTER COLUMN "sentByBdmId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_feedback" ADD COLUMN "outstandingQuestions" text;--> statement-breakpoint
ALTER TABLE "certain-os_team" ADD COLUMN "salesMethodology" text;