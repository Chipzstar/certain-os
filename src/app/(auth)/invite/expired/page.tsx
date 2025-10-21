import { RiTimeLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import Link from "next/link";

export default function ExpiredInvitePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto max-w-md space-y-6 px-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-yellow-100 p-4">
            <RiTimeLine className="h-12 w-12 text-yellow-600" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Invitation Expired
          </h1>
          <p className="text-lg text-gray-600">
            This invitation has expired and is no longer valid.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <p className="text-sm text-gray-500">
            Team invitations expire after 7 days for security reasons. Please contact the person who invited you to send a new invitation.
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
          Need a new invitation? Contact the team administrator to resend the invite.
        </div>
      </div>
    </div>
  );
}


