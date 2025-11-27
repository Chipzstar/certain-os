CREATE TABLE "certain-os_crm_action" (
	"id" text PRIMARY KEY NOT NULL,
	"bdrId" text NOT NULL,
	"teamId" text NOT NULL,
	"triggerType" text NOT NULL,
	"triggerId" text NOT NULL,
	"triggerDate" timestamp NOT NULL,
	"contactEmail" text,
	"contactName" text,
	"contactExternalId" text,
	"crmSystem" text NOT NULL,
	"taskCreated" boolean NOT NULL DEFAULT false,
	"taskId" text,
	"taskSubject" text,
	"taskPriority" text,
	"taskDueDate" timestamp,
	"noteCreated" boolean NOT NULL DEFAULT false,
	"noteId" text,
	"notePreview" text,
	"stageUpdated" boolean NOT NULL DEFAULT false,
	"previousStage" text,
	"newStage" text,
	"stageUpdateReason" text,
	"intentDetected" text,
	"confidenceScore" real,
	"aiReasoning" text,
	"processingTimeMs" integer NOT NULL DEFAULT 0,
	"errorMessage" text,
	"processedAt" timestamp NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certain-os_crm_action_bdrId_certain-os_user_id_fk" FOREIGN KEY ("bdrId") REFERENCES "public"."certain-os_user"("id") ON DELETE cascade ON UPDATE no action,
	CONSTRAINT "certain-os_crm_action_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "public"."certain-os_team"("id") ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX "crm_action_bdr_idx" ON "certain-os_crm_action" USING btree ("bdrId");--> statement-breakpoint
CREATE INDEX "crm_action_team_idx" ON "certain-os_crm_action" USING btree ("teamId");--> statement-breakpoint
CREATE INDEX "crm_action_trigger_idx" ON "certain-os_crm_action" USING btree ("triggerType", "triggerId");--> statement-breakpoint
CREATE INDEX "crm_action_trigger_date_idx" ON "certain-os_crm_action" USING btree ("triggerDate");--> statement-breakpoint
CREATE INDEX "crm_action_contact_email_idx" ON "certain-os_crm_action" USING btree ("contactEmail");--> statement-breakpoint

ALTER TABLE "certain-os_crm_action" ALTER COLUMN "taskCreated" SET DEFAULT false;--> statement-breakpoint
ALTER TABLE "certain-os_crm_action" ALTER COLUMN "noteCreated" SET DEFAULT false;--> statement-breakpoint
ALTER TABLE "certain-os_crm_action" ALTER COLUMN "stageUpdated" SET DEFAULT false;--> statement-breakpoint
ALTER TABLE "certain-os_crm_action" ALTER COLUMN "processingTimeMs" SET DEFAULT 0;