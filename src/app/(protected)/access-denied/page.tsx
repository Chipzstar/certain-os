"use client";

import Link from "next/link";
import { RiLockLine, RiArrowLeftLine } from "@remixicon/react";
import { Button } from "~/components/ui/button";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto max-w-md space-y-6 px-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-gray-100 p-4">
            <RiLockLine className="h-12 w-12 text-gray-600" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Access Denied
          </h1>
          <p className="text-lg text-gray-600">
            This page is currently only available to administrators.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <p className="text-sm text-gray-500">
            This feature is coming soon for all users. In the meantime, you can explore other available features.
          </p>
          
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild className="w-full">
              <Link href="/meetings">
                <RiArrowLeftLine className="mr-2 h-4 w-4" />
                Go to Meetings
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/integrations">
                View Integrations
              </Link>
            </Button>
          </div>
        </div>

        <div className="pt-6 text-xs text-gray-400">
          If you believe you should have access to this page, please contact your administrator.
        </div>
      </div>
    </div>
  );
}



