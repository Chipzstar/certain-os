ALTER TABLE "certain-os_meeting" ADD COLUMN "booked" timestamp;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "alerts" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "probability" real DEFAULT 50;--> statement-breakpoint
ALTER TABLE "certain-os_meeting" ADD COLUMN "suggestedActions" text;--> statement-breakpoint
CREATE INDEX "meeting_booked_idx" ON "certain-os_meeting" USING btree ("booked");--> statement-breakpoint
CREATE INDEX "meeting_probability_idx" ON "certain-os_meeting" USING btree ("probability");