"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RiMailLine, RiLockLine, RiEyeLine, RiEyeOffLine, RiGoogleFill } from "@remixicon/react";
import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error, data } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        toast.error(error.message ?? "Failed to sign in");
        return;
      }
      if (data) {
        console.log(data.user);
      }

      toast.success("Signed in successfully");
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSSO() {
    setIsGoogleLoading(true);
    try {
      // For now, we'll use a placeholder domain - this should be configured
      // based on the user's email domain or organization
      const userDomain = email.split('@')[1] ?? 'example.com';
      
      // Redirect to SSO provider - the SSO plugin will handle the OIDC flow
      const ssoUrl = `/api/auth/sso/sign-in?providerId=google-workspace&domain=${encodeURIComponent(userDomain)}&callbackURL=${encodeURIComponent('/')}`;
      
      // Redirect to the SSO provider
      window.location.href = ssoUrl;
      
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-2xl font-bold text-slate-900">
          Welcome back
        </CardTitle>
        <CardDescription className="text-slate-600">
          Sign in to your CertainOS account
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Google Sign In Button */}
        <div className="space-y-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSSO}
            disabled={isGoogleLoading || isLoading}
            className="w-full h-11 border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors"
          >
            <RiGoogleFill className="mr-2 h-4 w-4 text-red-500" />
            {isGoogleLoading ? "Signing in..." : "Continue with Google Workspace"}
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-500">Or continue with email</span>
            </div>
          </div>
        </div>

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
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 pr-10 h-11 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? (
                  <RiEyeOffLine className="h-4 w-4" />
                ) : (
                  <RiEyeLine className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          
          <Button 
            type="submit" 
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors" 
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

