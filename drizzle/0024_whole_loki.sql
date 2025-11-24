ALTER TABLE "certain-os_call" RENAME COLUMN "opportunityId" TO "salesloftConversationUrl";--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "salesloftConversationId" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "speakers" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "painPoints" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "salesloftAiSummary" text;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "actionItems" text;--> statement-breakpoint
CREATE INDEX "call_salesloft_conversation_idx" ON "certain-os_call" USING btree ("salesloftConversationId");--> statement-breakpoint
CREATE UNIQUE INDEX "call_salesloft_conversation_id_unique" ON "certain-os_call" USING btree ("salesloftConversationId") WHERE "salesloftConversationId" IS NOT NULL;