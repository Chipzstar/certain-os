import { RiArrowLeftLine, RiErrorWarningLine } from "@remixicon/react";
import Link from "next/link";
import { Button } from "~/components/ui/button";

export default function MeetingsNotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
      <div className="flex justify-center">
        <div className="rounded-full bg-gray-100 p-4">
          <RiErrorWarningLine className="h-12 w-12 text-gray-600" />
        </div>
      </div>
      <div className="mx-auto max-w-md space-y-6 px-6 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Meeting not found
          </h1>
          <p className="text-lg text-gray-600">
            The meeting you are looking for does not exist.
          </p>
        </div>
      </div>
      <div className="space-y-3 pt-4">
        <Button asChild className="w-full">
          <Link href="/meetings">
            <RiArrowLeftLine className="mr-2 h-4 w-4" />
            Go to Meetings
          </Link>
        </Button>
      </div>
    </div>
  );
}
