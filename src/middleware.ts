import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./lib/auth";

// Routes that require admin role
const adminOnlyRoutes = [
  "/",
  "/pipeline-health",
  "/forecasts",
  "/recovery-alerts",
  "/crm-hygiene",
  "/agents",
  "/permissions",
  '/analytics',
  '/revenue',
  '/test/backend-integration',
];

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  const isSignInPage = request.nextUrl.pathname === "/sign-in";
  const isAccessDeniedPage = request.nextUrl.pathname === "/access-denied";

  // If no session and not on sign-in page, redirect to sign-in
  if (!session && !isSignInPage) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // If has session and on sign-in page, redirect to home
  if (session && isSignInPage) {
    const userRole = session.user?.role;
    console.log(userRole);
    // Redirect based on role
    if (userRole === "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    } else {
      // Redirect non-admin users to meetings page
      return NextResponse.redirect(new URL("/meetings", request.url));
    }
  }

  // Check if current route requires admin access
  if (session && !isAccessDeniedPage) {
    const isAdminRoute = adminOnlyRoutes.includes(request.nextUrl.pathname);
    const isAdmin = session.user?.role === "admin";

    if (isAdminRoute && !isAdmin) {
      return NextResponse.redirect(new URL("/access-denied", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth endpoints)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*|icon.svg|logo.*|agentsimages).*)",
  ],
};

