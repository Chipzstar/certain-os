import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "~/lib/auth";
import { logger } from "~/lib/logger";
import {
  verifyOAuthState,
  getOAuthRedirectUri,
} from "~/lib/oauth/oauth-utils";
import {
  getProviderHandler,
  isProviderSupported,
} from "~/lib/oauth/providers";

const handler = async (
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) => {
  const { provider } = await params;
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  // Handle OAuth errors from provider
  if (error) {
    logger.error("OAuth provider error:", { error, provider });
    return NextResponse.redirect(
      new URL(`/onboarding/integrations?error=${error}`, request.url)
    );
  }

  // Validate required parameters
  if (!code) {
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=no_code", request.url)
    );
  }

  if (!state) {
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=no_state", request.url)
    );
  }

  // Verify and decode state parameter (CSRF protection)
  const decodedState = verifyOAuthState(state);
  if (!decodedState) {
    logger.error("Invalid OAuth state", { state, provider });
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=invalid_state", request.url)
    );
  }

  // Verify provider matches
  if (provider !== decodedState.provider) {
    logger.error("Provider mismatch", { expected: decodedState.provider, actual: provider });
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=provider_mismatch", request.url)
    );
  }

  // Get the current user session
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Verify user ID matches state
  if (session.user.id !== decodedState.userId) {
    logger.error("User ID mismatch", { 
      sessionUser: session.user.id, 
      stateUser: decodedState.userId 
    });
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=user_mismatch", request.url)
    );
  }

  try {
    // Check if provider is supported
    if (!isProviderSupported(provider)) {
      logger.error("Unsupported OAuth provider", { provider });
      return NextResponse.redirect(
        new URL(`/onboarding/integrations?error=provider_not_supported`, request.url)
      );
    }

    // Get the provider handler
    const providerHandler = getProviderHandler(provider);
    if (!providerHandler) {
      logger.error("No handler found for provider", { provider });
      return NextResponse.redirect(
        new URL(`/onboarding/integrations?error=provider_not_implemented`, request.url)
      );
    }

    // Get redirect URI
    const redirectUri = getOAuthRedirectUri(provider);

    // Call the provider-specific handler
    const result = await providerHandler({
      code,
      provider,
      userId: session.user.id,
      redirectUri,
    });

    // Redirect based on result
    return NextResponse.redirect(new URL(result.redirectUrl, request.url));
  } catch (error) {
    console.error("OAuth callback error:", error);
    logger.error("OAuth callback failed", { error, provider, userId: session.user.id });
    return NextResponse.redirect(
      new URL(`/onboarding/integrations?error=connection_failed`, request.url)
    );
  }
};

export { handler as GET };

