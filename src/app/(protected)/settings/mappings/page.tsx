import { redirect } from "next/navigation";
import { auth } from "~/lib/auth";
import { MappingsDashboard } from "~/app/_components/settings/mappings-dashboard";
import { headers } from "next/headers";
import { HydrateClient } from "~/trpc/server";

export default async function MappingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <HydrateClient>
      <MappingsDashboard />
    </HydrateClient>
  );
}

