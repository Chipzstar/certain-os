import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "./lib/auth";

// Routes that require admin role
const adminOnlyRoutes = [
  "/pipeline-health",
  "/forecasts",
  "/recovery-alerts",
  "/crm-hygiene",
  "/permissions",
  '/analytics',
  '/revenue',
];

const publicInvitePaths = [
  "/invite/invalid",
  "/invite/expired",
  "/invite/already-processed"
];

const publicPaths = [
  '/maintenance',
  "/zoom-integration",
  "/api/cron/refresh-tokens",
];

const authPages = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
];

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  const isAuthPage = authPages.includes(request.nextUrl.pathname);
  const isAccessDeniedPage = request.nextUrl.pathname === "/access-denied";
  const isInvitePage = request.nextUrl.pathname.startsWith("/invite/");
  
  const isInviteSignupPage = request.nextUrl.pathname.includes("/invite/") && request.nextUrl.pathname.endsWith("/signup");
  const isInviteSignInPage = request.nextUrl.pathname.includes("/invite/") && request.nextUrl.pathname.endsWith("/sign-in");
  const isPublicInvitePage = isInvitePage || publicInvitePaths.includes(request.nextUrl.pathname) || isInviteSignupPage || isInviteSignInPage;
  const isPublicPage = publicPaths.includes(request.nextUrl.pathname) || request.nextUrl.pathname.startsWith('/api/webhooks/');

  // If no session and not on sign-in page or public invite pages, redirect to sign-in
  if (!session && !isAuthPage && !isPublicInvitePage && !isPublicPage) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // If has session and on sign-in page, redirect to home
  if (session && isAuthPage) {
    const userRole = session.user?.role;
    const onboardingCompleted = session.user?.onboardingCompleted;
    
    // Redirect based on role and onboarding status
    if (userRole === "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    } else if (!onboardingCompleted) {
      // Redirect new users to onboarding
      return NextResponse.redirect(new URL("/onboarding/integrations", request.url));
    } else {
      // Redirect completed users to meetings page
      return NextResponse.redirect(new URL("/meetings", request.url));
    }
  }

  // Check if current route requires admin access or is an OAuth route
  if (session && !isAccessDeniedPage) {
    const isAdminRoute = adminOnlyRoutes.includes(request.nextUrl.pathname);
    const isAdmin = session.user?.role === "admin";
    const onboardingCompleted = session.user?.onboardingCompleted;
    
    // Separate OAuth routes from onboarding routes
    const isOAuthRoute = request.nextUrl.pathname.startsWith("/api/oauth/");
    const isOnboardingRoute = request.nextUrl.pathname.startsWith("/onboarding/");

    // Allow OAuth routes for all authenticated users (needed for integrations page)
    if (isOAuthRoute) {
      return NextResponse.next();
    }

    // Redirect non-admin users who haven't completed onboarding away from protected routes
    if (!isAdmin && !onboardingCompleted && !isOnboardingRoute && !isAuthPage) {
      return NextResponse.redirect(new URL("/onboarding/integrations", request.url));
    }

    // Redirect users who have completed onboarding away from onboarding pages
    if (onboardingCompleted && isOnboardingRoute) {
      return NextResponse.redirect(new URL("/meetings", request.url));
    }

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
     * Note: /invite/* routes are included to be handled by middleware but made public
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*|icon.svg|logo.*|agentsimages).*)",
  ],
};

