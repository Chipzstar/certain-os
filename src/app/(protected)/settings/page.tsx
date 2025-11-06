import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { HydrateClient } from "~/trpc/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { team } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { TeamSettingsForm } from "~/components/team-settings-form";
import { MappingsDashboard } from "~/app/_components/settings/mappings-dashboard";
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

  const isManager = !!managedTeam;
  const isAdmin = session.user.role === "admin";

  if (!isManager && !isAdmin) {
    redirect("/integrations");
  }

  // Fetch teams for Mappings dashboard (server-side)
  const teams = await api.teams.getTeams();

  return (
    <main className="relative min-h-screen w-full p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-600">
            Configure your team and mappings in one place
          </p>
        </div>

        <HydrateClient>
          <Tabs defaultValue={managedTeam ? "team" : "mappings"} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b bg-white">
              <TabsTrigger value="team" className="rounded-none">Team</TabsTrigger>
              <TabsTrigger value="mappings" className="rounded-none">
                Mappings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="team" className="pt-6">
              {managedTeam ? (
                <div className="rounded-lg border border-gray-200 bg-white p-6">
                  <div className="mb-4">
                    <h2 className="text-base font-medium text-gray-900">Team Settings</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      Configure your team’s sales process and methodology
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

            <TabsContent value="mappings" className="pt-6">
              <div className="rounded-lg border border-gray-200 bg-white p-6">
                <div className="mb-4">
                  <h2 className="text-base font-medium text-gray-900">Touchpoint Mappings</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Manage mappings and data associations for your teams
                  </p>
                </div>
                <MappingsDashboard teams={teams} />
              </div>
            </TabsContent>
          </Tabs>
        </HydrateClient>
      </div>
    </main>
  );
}

