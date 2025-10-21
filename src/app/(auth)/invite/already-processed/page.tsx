import { RiCheckLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import Link from "next/link";

export default function AlreadyProcessedInvitePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto max-w-md space-y-6 px-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-green-100 p-4">
            <RiCheckLine className="h-12 w-12 text-green-600" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Invitation Already Processed
          </h1>
          <p className="text-lg text-gray-600">
            This invitation has already been accepted or declined.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <p className="text-sm text-gray-500">
            You&apos;ve already responded to this team invitation. If you accepted it, you should have access to the team.
          </p>
          
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild className="w-full">
              <Link href="/teams">
                <RiArrowLeftLine className="mr-2 h-4 w-4" />
                Go to Teams
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                Go to Home
              </Link>
            </Button>
          </div>
        </div>

        <div className="pt-6 text-xs text-gray-400">
          If you&apos;re having trouble accessing the team, please contact your team administrator.
        </div>
      </div>
    </div>
  );
}

