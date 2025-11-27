ALTER TABLE "certain-os_call" RENAME COLUMN "transcription" TO "transcriptUrl";--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "transcriptData" text;