"use client";

import { RiArrowLeftLine, RiMailLine } from "@remixicon/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { authClient } from "~/lib/auth-client";

interface ForgotPasswordFormProps {
  error?: string;
}

export function ForgotPasswordForm({ error }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Show error toast if there's an error from redirect
  useEffect(() => {
    if (error === "invalid_token") {
      toast.error("Invalid or expired reset link", {
        description: "Please request a new password reset link.",
      });
    } else if (error === "no_token") {
      toast.error("No reset token found", {
        description: "Please request a password reset link.",
      });
    }
  }, [error]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await authClient.forgetPassword({
        email,
        redirectTo: "/reset-password",
      });

      if (error) {
        toast.error(error.message ?? "Failed to send reset email");
        return;
      }

      setEmailSent(true);
      toast.success("Password reset email sent!", {
        description: "Check your inbox for the reset link.",
      });
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  if (emailSent) {
    return (
      <Card className="w-full max-w-md border-0 bg-white/80 backdrop-blur-sm shadow-xl">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <RiMailLine className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            Check your email
          </CardTitle>
          <CardDescription className="text-slate-600">
            We&apos;ve sent a password reset link to{" "}
            <span className="font-medium text-slate-900">{email}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-green-50 border border-green-200 p-4">
            <p className="text-sm text-green-800">
              Click the link in the email to reset your password. The link will
              expire in 1 hour for security reasons.
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-slate-600">
              Didn&apos;t receive the email? Check your spam folder or{" "}
              <button
                onClick={() => setEmailSent(false)}
                className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                try again
              </button>
            </p>
          </div>

          <Link href="/sign-in">
            <Button variant="outline" className="w-full h-11 border-slate-200 hover:bg-slate-50">
              <RiArrowLeftLine className="mr-2 h-4 w-4" />
              Back to Sign In
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-2xl font-bold text-slate-900">
          Forgot your password?
        </CardTitle>
        <CardDescription className="text-slate-600">
          Enter your email address and we&apos;ll send you a link to reset your password
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email address
            </Label>
            <div className="relative">
              <RiMailLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                placeholder="[email protected]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Send reset link"}
          </Button>

          <div className="text-center">
            <Link href="/sign-in">
              <Button variant="link" className="text-sm text-slate-600 hover:text-indigo-600">
                <RiArrowLeftLine className="mr-1 h-3 w-3" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

