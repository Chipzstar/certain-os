import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "~/lib/auth";
import { logger } from "~/lib/logger";
import { generateOAuthState, getOAuthRedirectUri } from "~/lib/oauth/oauth-utils";
import {
  getInitiationHandler,
  hasInitiationHandler,
} from "~/lib/oauth/providers/initiation";

/**
 * OAuth initiation endpoint.
 * Generates the OAuth authorization URL and redirects the user to the provider.
 * 
 * GET /api/oauth/[provider]
 */
const handler = async (
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) => {
  const { provider } = await params;
  const searchParams = request.nextUrl.searchParams;
  const redirectTo = searchParams.get("redirect") ?? "/onboarding/integrations";

  // Get the current user session
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  try {
    // Check if provider has an initiation handler
    if (!hasInitiationHandler(provider)) {
      return NextResponse.json(
        { error: `OAuth not implemented for provider: ${provider}` },
        { status: 501 }
      );
    }

    // Get the initiation handler
    const initiationHandler = getInitiationHandler(provider);
    if (!initiationHandler) {
      return NextResponse.json(
        { error: `No handler found for provider: ${provider}` },
        { status: 500 }
      );
    }

    const redirectUri = getOAuthRedirectUri(provider);

    // Call the provider-specific initiation handler
    const result = initiationHandler({
      provider,
      redirectUri,
      state: "", // Will be generated with PKCE info
    });

    logger.info("OAuth initiation result", { result });

    // Generate secure state parameter with redirect context and PKCE code verifier
    const state = generateOAuthState(
      session.user.id, 
      provider, 
      redirectTo, 
      result.codeVerifier
    );

    // Update the auth URL with the new state if needed
    const finalAuthUrl = result.authUrl.replace(/state=[^&]*/, `state=${encodeURIComponent(state)}`);

    // Redirect to OAuth provider
    return NextResponse.redirect(finalAuthUrl);
  } catch (error) {
    console.error("OAuth initiation error:", error);
    return NextResponse.redirect(
      new URL(`${redirectTo}?error=oauth_initiation_failed`, request.url)
    );
  }
};

export { handler as GET };


