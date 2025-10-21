import { RiErrorWarningLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import Link from "next/link";

export default function InvalidInvitePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto max-w-md space-y-6 px-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-red-100 p-4">
            <RiErrorWarningLine className="h-12 w-12 text-red-600" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Invalid Invitation
          </h1>
          <p className="text-lg text-gray-600">
            This invitation link is invalid or has been removed.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <p className="text-sm text-gray-500">
            The invitation you&apos;re looking for doesn&apos;t exist or has been cancelled by the team administrator.
          </p>
          
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild className="w-full">
              <Link href="/">
                <RiArrowLeftLine className="mr-2 h-4 w-4" />
                Go to Home
              </Link>
            </Button>
          </div>
        </div>

        <div className="pt-6 text-xs text-gray-400">
          If you believe this is an error, please contact the person who invited you.
        </div>
      </div>
    </div>
  );
}

