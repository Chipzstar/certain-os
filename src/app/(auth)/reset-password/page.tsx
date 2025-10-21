import { redirect } from "next/navigation";
import { ResetPasswordForm } from "./reset-password-form";

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string; error?: string }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const { token, error } = params;

  // Handle invalid or expired token
  if (error === "INVALID_TOKEN") {
    redirect("/forgot-password?error=invalid_token");
  }

  // Redirect if no token is provided
  if (!token) {
    redirect("/forgot-password?error=no_token");
  }

  return <ResetPasswordForm token={token} />;
}
