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
    <Card className="w-full max-w-lg border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-3xl font-bold text-slate-900">
          Sign In to Join Team
        </CardTitle>
        <CardDescription className="text-lg text-slate-600">
          You&apos;ve been invited to join{" "}
          <span className="font-semibold text-slate-900">{teamName}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email address
            </Label>
            <div className="relative">
              <RiMailLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                value={email}
                readOnly
                disabled
                className="pl-10 h-11 bg-slate-50 border-slate-200"
              />
            </div>
            <p className="text-xs text-slate-500">
              This email is associated with your invitation
            </p>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <RiLockLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-base transition-colors" 
            disabled={isLoading || acceptInviteMutation.isPending}
          >
            {isLoading || acceptInviteMutation.isPending ? "Signing In..." : "Sign In & Join Team"}
          </Button>
        </form>

        {/* Footer note */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            You already have an account with this email. Sign in to accept the invitation.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
