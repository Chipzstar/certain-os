-- Add salesloftConversationId column to call table
ALTER TABLE "certain-os_call" ADD COLUMN "salesloftConversationId" text;

-- Add conversation intelligence columns to call table
ALTER TABLE "certain-os_call" ADD COLUMN "speakers" text;
ALTER TABLE "certain-os_call" ADD COLUMN "painPoints" text;
ALTER TABLE "certain-os_call" ADD COLUMN "salesloftAiSummary" text;
ALTER TABLE "certain-os_call" ADD COLUMN "actionItems" text;

-- Add index for salesloftConversationId
CREATE INDEX IF NOT EXISTS "call_salesloft_conversation_idx" ON "certain-os_call" USING btree ("salesloftConversationId");

-- Add unique constraint for salesloftConversationId (only if not null)
CREATE UNIQUE INDEX IF NOT EXISTS "call_salesloft_conversation_id_unique" ON "certain-os_call" USING btree ("salesloftConversationId") WHERE "salesloftConversationId" IS NOT NULL;

