ALTER TABLE "certain-os_call_insight" ADD COLUMN "agentRunId" text;--> statement-breakpoint
ALTER TABLE "certain-os_crm_action" ADD COLUMN "agentRunId" text;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_feedback" ADD COLUMN "agentRunId" text;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD COLUMN "agentRunId" text;--> statement-breakpoint
ALTER TABLE "certain-os_slack_message" ADD COLUMN "agentRunId" text;--> statement-breakpoint
ALTER TABLE "certain-os_call_insight" ADD CONSTRAINT "certain-os_call_insight_agentRunId_certain-os_agent_run_id_fk" FOREIGN KEY ("agentRunId") REFERENCES "public"."certain-os_agent_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_crm_action" ADD CONSTRAINT "certain-os_crm_action_agentRunId_certain-os_agent_run_id_fk" FOREIGN KEY ("agentRunId") REFERENCES "public"."certain-os_agent_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_meeting_feedback" ADD CONSTRAINT "certain-os_meeting_feedback_agentRunId_certain-os_agent_run_id_fk" FOREIGN KEY ("agentRunId") REFERENCES "public"."certain-os_agent_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_salesforce_note" ADD CONSTRAINT "certain-os_salesforce_note_agentRunId_certain-os_agent_run_id_fk" FOREIGN KEY ("agentRunId") REFERENCES "public"."certain-os_agent_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certain-os_slack_message" ADD CONSTRAINT "certain-os_slack_message_agentRunId_certain-os_agent_run_id_fk" FOREIGN KEY ("agentRunId") REFERENCES "public"."certain-os_agent_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "call_insight_agent_run_idx" ON "certain-os_call_insight" USING btree ("agentRunId");--> statement-breakpoint
CREATE INDEX "crm_action_agent_run_idx" ON "certain-os_crm_action" USING btree ("agentRunId");--> statement-breakpoint
CREATE INDEX "meeting_feedback_agent_run_idx" ON "certain-os_meeting_feedback" USING btree ("agentRunId");--> statement-breakpoint
CREATE INDEX "salesforce_note_agent_run_idx" ON "certain-os_salesforce_note" USING btree ("agentRunId");--> statement-breakpoint
CREATE INDEX "slack_message_agent_run_idx" ON "certain-os_slack_message" USING btree ("agentRunId");