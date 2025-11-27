import "~/styles/globals.css";

import { type Metadata } from "next";
import { Inter } from "next/font/google";

import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "~/components/ui/sonner";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "CertainOS - Revenue & Visibility Platform",
  description:
    "One place for Sales Managers and RevOps to see the full picture",
  icons: [{ rel: "icon", url: "/icon.svg" }],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-sans",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body>
        <TRPCReactProvider>
          {children}
          <Analytics />
          <Toaster />
        </TRPCReactProvider>
      </body>
    </html>
  );
}
