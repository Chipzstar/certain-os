import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { logger } from "~/lib/logger";

const handler = async (
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) => {
  const { provider } = await params;
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  // Handle OAuth errors
  if (error) {
    return NextResponse.redirect(
      new URL(`/onboarding/integrations?error=${error}`, request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/onboarding/integrations?error=no_code", request.url)
    );
  }

  // Get the current user session
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    return NextResponse.redirect(
      new URL("/sign-in", request.url)
    );
  }

  try {
    // In a real implementation, you would exchange the code for tokens
    // For now, we'll simulate a successful connection
    const mockTokens = {
      accessToken: `mock_access_token_${provider}_${Date.now()}`,
      refreshToken: `mock_refresh_token_${provider}_${Date.now()}`,
      expiresAt: new Date(Date.now() + 3600 * 1000), // 1 hour from now
      scopes: ["read", "write"],
    };

    // Store the integration credential
    const [newCredential] = await db.insert(integrationCredential).values({
      id: `${session.user.id}_${provider}_${Date.now()}`,
      userId: session.user.id,
      provider: provider as "gmail" | "calendar" | "hubspot" | "salesforce" | "slack",
      scope: "user",
      encryptedAccessToken: mockTokens.accessToken, // Should be encrypted in production
      encryptedRefreshToken: mockTokens.refreshToken,
      tokenExpiresAt: mockTokens.expiresAt,
      scopes: JSON.stringify(mockTokens.scopes),
      status: "active",
      lastSyncedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    logger.debug("newCredential", newCredential);

    // Redirect back to onboarding with success
    return NextResponse.redirect(
      new URL(`/onboarding/integrations?connected=${provider}`, request.url)
    );
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(
      new URL(`/onboarding/integrations?error=connection_failed`, request.url)
    );
  }
}

export { handler as GET };

