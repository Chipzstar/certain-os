CREATE TABLE "certain-os_meeting_brief" (
	"id" text PRIMARY KEY NOT NULL,
	"meetingId" text NOT NULL,
	"teamId" text NOT NULL,
	"content" text NOT NULL,
	"researchData" text,
	"status" text DEFAULT 'generated' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certain-os_meeting_brief" ADD CONSTRAINT "certain-os_meeting_brief_meetingId_certain-os_meeting_id_fk" FOREIGN KEY ("meetingId") REFERENCES "public"."certain-os_meeting"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_brief" ADD CONSTRAINT "certain-os_meeting_brief_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meeting_brief_meeting_idx" ON "certain-os_meeting_brief" USING btree ("meetingId");--> statement-breakpoint
CREATE INDEX "meeting_brief_team_idx" ON "certain-os_meeting_brief" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "meeting_brief_status_idx" ON "certain-os_meeting_brief" USING btree ("status");