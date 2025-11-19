ALTER TABLE "certain-os_call" DROP CONSTRAINT "certain-os_call_salesforceId_unique";--> statement-breakpoint
ALTER TABLE "certain-os_call" ALTER COLUMN "salesforceId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "certain-os_call" ADD COLUMN "salesloftCallDataRecordId" text;--> statement-breakpoint
CREATE INDEX "call_salesloft_cdr_idx" ON "certain-os_call" USING btree ("salesloftCallDataRecordId");--> statement-breakpoint
CREATE UNIQUE INDEX "call_salesloft_id_unique" ON "certain-os_call" USING btree ("salesloftId") WHERE "salesloftId" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "call_salesloft_cdr_id_unique" ON "certain-os_call" USING btree ("salesloftCallDataRecordId") WHERE "salesloftCallDataRecordId" IS NOT NULL;