import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers()
  });
  console.log(session);

  const isSignInPage = request.nextUrl.pathname === "/sign-in";

  // If no session and not on sign-in page, redirect to sign-in
  if (!session && !isSignInPage) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // If has session and on sign-in page, redirect to home
  if (session && isSignInPage) {
    return NextResponse.redirect(new URL("/", request.url));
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

