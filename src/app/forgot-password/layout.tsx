import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forgot Password | CertainAI",
  description: "Reset your CertainAI account password",
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

