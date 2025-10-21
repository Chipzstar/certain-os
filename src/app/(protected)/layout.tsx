import { Analytics } from "@vercel/analytics/next";
import { AppSidebar } from "~/components/app-sidebar";
import { SidebarProvider } from "~/components/ui/sidebar";
import { cookies } from "next/headers";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <main className="flex h-full min-h-screen w-full grow flex-col overflow-x-hidden bg-gray-50">
        {children}
        <Analytics />
      </main>
    </SidebarProvider>
  );
}
