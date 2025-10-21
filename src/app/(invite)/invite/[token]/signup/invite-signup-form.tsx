"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { toast } from "sonner";
import { RiLockLine, RiMailLine, RiUserLine } from "@remixicon/react";
import { api } from "~/trpc/react";

interface InviteSignupFormProps {
  inviteId: string;
  email: string;
  teamName: string;
}

export function InviteSignupForm({ inviteId, email, teamName }: InviteSignupFormProps) {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const acceptInviteMutation = api.invites.acceptInvite.useMutation({
    onSuccess: () => {
      toast.success("Welcome to the team!", {
        description: "You have successfully joined the team.",
      });
      router.push("/teams");
    },
    onError: (error) => {
      toast.error("Failed to join team", {
        description: error.message,
      });
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      // Create user account using Better Auth
      const { error: signupError } = await authClient.signUp.email({
        email,
        password,
        name,
      });

      if (signupError) {
        toast.error(signupError.message ?? "Failed to create account");
        setIsLoading(false);
        return;
      }

      // Sign in the user
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        toast.error("Account created but failed to sign in. Please sign in manually.");
        router.push("/sign-in");
        return;
      }

      // Accept the invite and add user to team
      router.push("/onboarding/integrations");
      acceptInviteMutation.mutate({ inviteId });
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-lg border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-3xl font-bold text-slate-900">
          Create Your Account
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

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-slate-700">
              Full Name
            </Label>
            <div className="relative">
              <RiUserLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-slate-700">
              Password
            </Label>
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
                minLength={8}
                className="pl-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            <p className="text-xs text-slate-500">
              Must be at least 8 characters
            </p>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
              Confirm Password
            </Label>
            <div className="relative">
              <RiLockLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
                minLength={8}
                className="pl-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-base transition-colors" 
            disabled={isLoading || acceptInviteMutation.isPending}
          >
            {isLoading || acceptInviteMutation.isPending ? "Creating Account..." : "Create Account & Join Team"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
