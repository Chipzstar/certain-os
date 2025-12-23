import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { OnboardingIntegrationsPage } from "./onboarding-integrations-page";
import { env } from "~/env";

export default async function IntegrationsOnboardingPage() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  // If user has already completed onboarding, redirect to meetings
  if (session.user.onboardingCompleted) {
    redirect("/meetings");
  }

  return <OnboardingIntegrationsPage environment={env.DOPPLER_ENVIRONMENT}/>;
}
