import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { TeamSettingsForm } from "~/components/team-settings-form";
import { MappingsDashboard } from "~/app/_components/settings/mappings-dashboard";
import { BriefPreferencesForm } from "~/components/brief-preferences-form";
import { DraftSettingsForm } from "~/components/draft-settings-form";
import { api } from "~/trpc/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // Fetch first managed team (for Team Settings)
  const [managedTeam] = await db
    .select({ id: team.id, salesMethodology: team.salesMethodology })
    .from(team)
    .where(eq(team.managerId, session.user.id))
    .limit(1);

  if (!managedTeam) {
    redirect("/integrations");
  }

  // Fetch teams for Mappings dashboard (server-side)
  const teams = await api.teams.getTeams();

  // Fetch brief preferences (server-side)
  const briefPreferences = await api.briefPreferences.get({
    teamId: managedTeam.id
  });

  // Fetch draft settings (server-side)
  const draftSettings = await api.drafts.getTeamDraftSettings({
    teamId: managedTeam.id
  });

  void api.accounts.getMappingOverrides.prefetch(
    { teamId: managedTeam.id, limit: 50 }
  );

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-600">
            Configure your team and mappings in one place
          </p>
        </div>

        <HydrateClient>
          <Tabs defaultValue={managedTeam ? "team" : "mappings"} className="w-full">
            <div className="border-b border-gray-200">
              <TabsList className="h-auto w-full justify-start gap-8 rounded-none border-0 bg-transparent p-0">
                <TabsTrigger
                  value="team"
                  className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent data-[state=active]:text-gray-900 data-[state=active]:shadow-none"
                >
                  Team
                </TabsTrigger>
                <TabsTrigger
                  value="brief-preferences"
                  className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent data-[state=active]:text-gray-900 data-[state=active]:shadow-none"
                >
                  Brief Preferences
                </TabsTrigger>
                <TabsTrigger
                  value="email-drafts"
                  className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent data-[state=active]:text-gray-900 data-[state=active]:shadow-none"
                >
                  Email Drafts
                </TabsTrigger>
                <TabsTrigger
                  value="mappings"
                  className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-0 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent data-[state=active]:text-gray-900 data-[state=active]:shadow-none"
                >
                  Mappings
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="team" className="mt-6">
              {managedTeam ? (
                <div className="rounded-lg border border-gray-200 bg-white p-6">
                  <div className="mb-4">
                    <h2 className="text-base font-medium text-gray-900">Team Settings</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      Configure your team&apos;s sales process and methodology
                    </p>
                  </div>
                  <TeamSettingsForm
                    teamId={managedTeam.id}
                    initialMethodology={managedTeam.salesMethodology}
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
                  <p className="text-sm text-gray-600">No managed team found.</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="brief-preferences" className="mt-6">
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4">
                  <h2 className="text-base font-medium text-gray-900">Meeting Brief Preferences</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Configure when and how you receive meeting briefs
                  </p>
                </div>
                <BriefPreferencesForm teamId={managedTeam.id} initialData={briefPreferences} />
              </div>
            </TabsContent>

            <TabsContent value="email-drafts" className="mt-6">
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4">
                  <h2 className="text-base font-medium text-gray-900">Email Draft Settings</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Configure automated email draft generation for your team
                  </p>
                </div>
                <DraftSettingsForm teamId={managedTeam.id} initialData={draftSettings} />
              </div>
            </TabsContent>

            <TabsContent value="mappings" className="mt-6">
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4">
                  <h2 className="text-base font-medium text-gray-900">Touchpoint Mappings</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Manage mappings and data associations for your teams
                  </p>
                </div>
                <MappingsDashboard initialTeamId={managedTeam.id} teams={teams} />
              </div>
            </TabsContent>
          </Tabs>
        </HydrateClient>
      </div>
    </main>
  );
}

