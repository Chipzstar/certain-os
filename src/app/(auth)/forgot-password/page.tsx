import { ForgotPasswordForm } from "./forgot-password-form";

interface ForgotPasswordPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const error = params.error;

  return <ForgotPasswordForm error={error} />;
}
