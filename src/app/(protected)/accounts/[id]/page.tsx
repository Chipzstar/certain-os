import { redirect, notFound } from "next/navigation";
import { auth } from "~/lib/auth";
import { AccountDetailView } from "~/app/_components/accounts/account-detail-view";
import { headers } from "next/headers";
import { api } from "~/trpc/server";
import { TRPCError } from "@trpc/server";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const paramsData = await params;
  const id = paramsData.id;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }
  
  // Fetch account data on the server
  let accountData;
  try {
    accountData = await api.accounts.getById({ id });
  } catch (error) {
    // If account not found, show Next.js 404 page
    if (error instanceof TRPCError && error.code === "NOT_FOUND") {
      notFound();
    }
    // Re-throw other errors
    throw error;
  }

  //prefetch touchpoints data
  void api.accounts.getTouchpoints.prefetch({
    accountId: id,
    type: "all",
    limit: 50,
  });

  return <AccountDetailView accountId={id} initialData={accountData} />;
}
