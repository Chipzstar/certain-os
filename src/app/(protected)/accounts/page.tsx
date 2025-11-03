import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { api, HydrateClient } from "~/trpc/server";
import { AccountsDashboard } from "~/app/_components/accounts/accounts-dashboard";

export default async function AccountsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  // Fetch initial accounts data on the server
  const initialData = await api.accounts.list({
    sortBy: "engagementScore",
    sortOrder: "desc",
    limit: 50,
  });

  return (
    <HydrateClient>
      <AccountsDashboard initialData={initialData} />
    </HydrateClient>
  );
}

