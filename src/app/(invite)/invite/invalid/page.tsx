import { RiErrorWarningLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";
import Link from "next/link";

export default function InvalidInvitePage() {
  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 shadow-lg">
          <RiErrorWarningLine className="h-10 w-10 text-red-600" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-900">
            Invalid Invitation
          </h1>
          <p className="text-lg text-slate-600">
            This invitation link is invalid or has been removed.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border-0 bg-white/80 backdrop-blur-sm p-8 shadow-xl">
        <div className="space-y-6 text-center">
          <p className="text-slate-600">
            The invitation you&apos;re looking for doesn&apos;t exist or has been cancelled by the team administrator.
          </p>
          
          <Button asChild className="w-full h-12 bg-slate-600 hover:bg-slate-700 text-white font-medium">
            <Link href="/">
              <RiArrowLeftLine className="mr-2 h-5 w-5" />
              Go to Home
            </Link>
          </Button>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm text-slate-500">
          If you believe this is an error, please contact the person who invited you.
        </p>
      </div>
    </div>
  );
}

