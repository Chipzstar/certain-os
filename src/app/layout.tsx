import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";
import { cookies } from "next/headers";

import { Analytics } from "@vercel/analytics/next";
import { AppSidebar } from "~/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "CertainOS - Revenue & Visibility Platform",
  description:
    "One place for Sales Managers and RevOps to see the full picture",
  icons: [{ rel: "icon", url: "/icon.svg" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  return (
    <html lang="en" className={`${geist.variable} antialiased`}>
      <body>
        <TRPCReactProvider>
          <SidebarProvider
            defaultOpen={defaultOpen}
            style={{
              "--sidebar-width": "16rem",
              "--sidebar-width-mobile": "20rem",
            }}
          >
            <AppSidebar />
            <main className="flex h-full min-h-screen w-full grow flex-col overflow-x-hidden bg-gray-50">
              {children}
              <Analytics />
            </main>
          </SidebarProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
