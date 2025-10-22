CREATE TABLE "certain-os_call_insight" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"insightType" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"severity" text NOT NULL,
	"priority" text NOT NULL,
	"actionable" boolean DEFAULT false NOT NULL,
	"callId" text NOT NULL,
	"analysisData" text,
	"recommendations" text,
	"metadata" text,
	"dismissedAt" timestamp,
	"dismissedBy" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD COLUMN "latestIntent" text;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD COLUMN "latestSentiment" text;--> statement-breakpoint
ALTER TABLE "certain-os_email_conversation" ADD COLUMN "latestUrgency" text;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD CONSTRAINT "certain-os_call_insight_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD CONSTRAINT "certain-os_call_insight_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD CONSTRAINT "certain-os_call_insight_callId_certain-os_call_id_fk" FOREIGN KEY ("callId") REFERENCES "public"."certain-os_call"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD CONSTRAINT "certain-os_call_insight_dismissedBy_certain-os_user_id_fk" FOREIGN KEY ("dismissedBy") REFERENCES "public"."certain-os_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "call_insight_bdr_idx" ON "certain-os_call_insight" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "call_insight_team_idx" ON "certain-os_call_insight" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "call_insight_call_idx" ON "certain-os_call_insight" USING btree ("callId");--> statement-breakpoint
CREATE INDEX "call_insight_created_idx" ON "certain-os_call_insight" USING btree ("createdAt");