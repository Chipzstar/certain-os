ALTER TABLE "certain-os_meeting" ADD COLUMN "recallBotId" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingStatus" text DEFAULT 'idle';--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingUrl" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "transcriptUrl" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "transcriptData" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "hasRecording" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingStartedAt" timestamp;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingCompletedAt" timestamp;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingDuration" integer;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "recordingError" text;--> statement-breakpoint
CREATE INDEX "meeting_recall_bot_idx" ON "certain-os_meeting" USING btree ("recallBotId");--> statement-breakpoint
CREATE INDEX "meeting_recording_status_idx" ON "certain-os_meeting" USING btree ("recordingStatus");