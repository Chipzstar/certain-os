import { redirect } from "next/navigation";
import { auth } from "~/lib/auth";
import { AccountDetailView } from "~/app/_components/accounts/account-detail-view";
import { headers } from "next/headers";
import { HydrateClient } from "~/trpc/server";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const paramsData = await params;
  const id = paramsData.id;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <HydrateClient>
      <AccountDetailView accountId={id} />
    </HydrateClient>
  );
}

