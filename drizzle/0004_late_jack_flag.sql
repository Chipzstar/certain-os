CREATE TABLE "certain-os_report" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"teamId" text,
	"reportName" text NOT NULL,
	"context" text NOT NULL,
	"fileType" text NOT NULL,
	"gcsPath" text NOT NULL,
	"fileSize" integer,
	"status" text DEFAULT 'generating' NOT NULL,
	"errorMessage" text,
	"promptUsed" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certain-os_report" ADD CONSTRAINT "certain-os_report_userId_certain-os_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_report" ADD CONSTRAINT "certain-os_report_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "report_user_idx" ON "certain-os_report" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "report_team_idx" ON "certain-os_report" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "report_context_idx" ON "certain-os_report" USING btree ("context");--> statement-breakpoint
CREATE INDEX "report_status_idx" ON "certain-os_report" USING btree ("status");--> statement-breakpoint
CREATE INDEX "report_created_idx" ON "certain-os_report" USING btree ("createdAt");