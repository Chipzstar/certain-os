ALTER TABLE "certain-os_call" ADD COLUMN "salesloftSyncedAt" timestamp;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "aiProcessedAt" timestamp;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD COLUMN "confidence" real;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD COLUMN "processingDuration" integer;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD COLUMN "qualityScore" integer;