-- Create teams table
CREATE TABLE IF NOT EXISTS "certain-os_team" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"managerId" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- Create team_member table
CREATE TABLE IF NOT EXISTS "certain-os_team_member" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"userId" text NOT NULL,
	"role" text DEFAULT 'bdr' NOT NULL,
	"joinedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- Create team_invite table
CREATE TABLE IF NOT EXISTS "certain-os_team_invite" (
	"id" text PRIMARY KEY NOT NULL,
	"teamId" text NOT NULL,
	"email" text NOT NULL,
	"invitedBy" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"expiresAt" timestamp NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- Add foreign key constraints
DO $$ BEGIN
 ALTER TABLE "certain-os_team" ADD CONSTRAINT "certain-os_team_managerId_certain-os_user_id_fk" FOREIGN KEY ("managerId") REFERENCES "certain-os_user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

DO $$ BEGIN
 ALTER TABLE "certain-os_team_member" ADD CONSTRAINT "certain-os_team_member_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "certain-os_team"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

DO $$ BEGIN
 ALTER TABLE "certain-os_team_member" ADD CONSTRAINT "certain-os_team_member_userId_certain-os_user_id_fk" FOREIGN KEY ("userId") REFERENCES "certain-os_user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

DO $$ BEGIN
 ALTER TABLE "certain-os_team_invite" ADD CONSTRAINT "certain-os_team_invite_teamId_certain-os_team_id_fk" FOREIGN KEY ("teamId") REFERENCES "certain-os_team"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

DO $$ BEGIN
 ALTER TABLE "certain-os_team_invite" ADD CONSTRAINT "certain-os_team_invite_invitedBy_certain-os_user_id_fk" FOREIGN KEY ("invitedBy") REFERENCES "certain-os_user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

