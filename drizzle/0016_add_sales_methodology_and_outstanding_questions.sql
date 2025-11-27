-- Add salesMethodology field to team table
ALTER TABLE "certain-os_team" ADD COLUMN "salesMethodology" text;

-- Add outstandingQuestions field to meeting_feedback table
ALTER TABLE "certain-os_meeting_feedback" ADD COLUMN "outstandingQuestions" text;
