"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { toast } from "sonner";
import { RiLockLine, RiMailLine } from "@remixicon/react";
import { api } from "~/trpc/react";
import Link from "next/link";

interface InviteSignInFormProps {
  inviteId: string;
  email: string;
  teamName: string;
}

export function InviteSignInForm({ inviteId, email, teamName }: InviteSignInFormProps) {
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const acceptInviteMutation = api.invites.acceptInvite.useMutation({
    onSuccess: () => {
      toast.success("Welcome to the team!", {
        description: "You have successfully joined the team.",
      });
      router.push("/integrations");
    },
    onError: (error) => {
      toast.error("Failed to join team", {
        description: error.message,
      });
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setIsLoading(true);

    try {
      // Sign in the user
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        toast.error(signInError.message ?? "Failed to sign in");
        setIsLoading(false);
        return;
      }

      // Accept the invite and add user to team
      router.push("/onboarding/integrations");
      acceptInviteMutation.mutate({ inviteId });
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Sign In to Join Team</CardTitle>
          <CardDescription>
            You&apos;ve been invited to join <strong>{teamName}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email (read-only) */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <RiMailLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="pl-10 bg-gray-50"
                />
              </div>
              <p className="text-xs text-gray-500">
                This email is associated with your invitation
              </p>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <RiLockLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="pl-10"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-indigo-600 hover:bg-indigo-700" 
              disabled={isLoading || acceptInviteMutation.isPending}
            >
              {isLoading || acceptInviteMutation.isPending ? "Signing In..." : "Sign In & Join Team"}
            </Button>
          </form>

          {/* Footer note */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              You already have an account with this email. Sign in to accept the invitation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
