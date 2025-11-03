import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import { MappingsDashboard } from "~/app/_components/settings/mappings-dashboard";

export default async function MappingsPage() {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return <MappingsDashboard />;
}

