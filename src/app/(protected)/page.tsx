import { api } from "~/trpc/server";
import { AIHomeDashboard } from "../_components/ai-home/ai-home-dashboard";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { redirect } from "next/navigation";
import { HydrateClient } from "~/trpc/server";

export default async function Home() {
  await api.healthcheck.health();
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }
  const isAdmin = session.user.role === "admin";

  return (
    <>
      <HydrateClient>
        <AIHomeDashboard isAdmin={isAdmin} user={session.user} />
      </HydrateClient>
    </>
  );
}
