import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password | CertainAI",
  description: "Create a new password for your CertainAI account",
};

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

