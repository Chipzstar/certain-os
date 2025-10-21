import { RiCheckLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import Link from "next/link";

export default function AlreadyProcessedInvitePage() {
  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 shadow-lg">
          <RiCheckLine className="h-10 w-10 text-green-600" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-900">
            Invitation Already Processed
          </h1>
          <p className="text-lg text-slate-600">
            This invitation has already been accepted or declined.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border-0 bg-white/80 backdrop-blur-sm p-8 shadow-xl">
        <div className="space-y-6 text-center">
          <p className="text-slate-600">
            You&apos;ve already responded to this team invitation. If you accepted it, you should have access to the team.
          </p>
          
          <div className="space-y-3">
            <Button asChild className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium">
              <Link href="/teams">
                <RiArrowLeftLine className="mr-2 h-5 w-5" />
                Go to Teams
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full h-12 border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">
              <Link href="/">
                Go to Home
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm text-slate-500">
          If you&apos;re having trouble accessing the team, please contact your team administrator.
        </p>
      </div>
    </div>
  );
}

