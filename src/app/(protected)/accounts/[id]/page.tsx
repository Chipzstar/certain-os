import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import { AccountDetailView } from "~/app/_components/accounts/account-detail-view";

interface AccountDetailPageProps {
  params: {
    id: string;
  };
}

export default async function AccountDetailPage({ params }: AccountDetailPageProps) {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return <AccountDetailView accountId={params.id} />;
}

