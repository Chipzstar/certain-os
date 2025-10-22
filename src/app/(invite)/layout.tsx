import type { Metadata } from "next";
import Image from "next/image";
import { Toaster } from "~/components/ui/sonner";

export const metadata: Metadata = {
  title: "Team Invitation | CertainOS",
  description: "Join your team on CertainOS",
};

export default function InviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
      
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center rounded-xl backdrop-blur-sm shadow-sm">
            <Image src="/logo.svg" alt="CertainOS" width={48} height={48} />
          </div>
          <div className="flex items-center space-x-2">
            <Image
              src="/logo_text.png"
              alt="CertainOS"
              width={120}
              height={32}
              className="hidden sm:block"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex min-h-[calc(100vh-140px)] items-center justify-center p-6">
        <div className="w-full max-w-lg">
          {children}
        </div>
      </main>

      <Toaster />
    </div>
  );
}
