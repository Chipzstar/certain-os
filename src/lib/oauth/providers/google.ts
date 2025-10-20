/**
 * Google OAuth provider implementation.
 * Handles Gmail and Calendar OAuth flows.
 */

import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { exchangeGoogleCode } from "~/lib/oauth/oauth-utils";
import { encryptToken } from "~/server/crypto";
import { logger } from "~/lib/logger";

export interface OAuthCallbackResult {
  success: boolean;
  redirectUrl: string;
  error?: string;
}

export interface OAuthCallbackParams {
  code: string;
  provider: string;
  userId: string;
  redirectUri: string;
}

/**
 * Handle Gmail OAuth callback.
 */
export async function handleGmailCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri } = params;

  try {
    // Exchange code for tokens
    const tokenResponse = await exchangeGoogleCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Google", { userId, provider: "gmail" });
    }

    // Calculate token expiration
    const expiresAt = new Date(Date.now() + tokenResponse.expires_in * 1000);

    // Encrypt tokens before storing
    const encryptedAccessToken = encryptToken(tokenResponse.access_token);
    const encryptedRefreshToken = tokenResponse.refresh_token
      ? encryptToken(tokenResponse.refresh_token)
      : null;

    // Parse granted scopes
    const grantedScopes = tokenResponse.scope.split(" ");

    // Check if Gmail credential already exists
    const existingGmail = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.provider, "gmail")
        )
      )
      .limit(1);

    if (existingGmail.length > 0) {
      // Update existing credential
      await db
        .update(integrationCredential)
        .set({
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          scopes: JSON.stringify(grantedScopes),
          status: "active",
          lastRefreshed: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, existingGmail[0]!.id));

      logger.info("Updated Gmail credential", { userId });
    } else {
      // Create new credential
      await db.insert(integrationCredential).values({
        id: `${userId}_gmail_${Date.now()}`,
        userId,
        provider: "gmail",
        scope: "user",
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiresAt: expiresAt,
        scopes: JSON.stringify(grantedScopes),
        status: "active",
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      logger.info("Created Gmail credential", { userId });
    }

    return {
      success: true,
      redirectUrl: "/onboarding/integrations?connected=gmail",
    };
  } catch (error) {
    logger.error("Gmail OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: "/onboarding/integrations?error=connection_failed",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Handle Calendar OAuth callback.
 */
export async function handleCalendarCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri } = params;

  try {
    // Exchange code for tokens
    const tokenResponse = await exchangeGoogleCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Google", { userId, provider: "calendar" });
    }

    // Calculate token expiration
    const expiresAt = new Date(Date.now() + tokenResponse.expires_in * 1000);

    // Encrypt tokens before storing
    const encryptedAccessToken = encryptToken(tokenResponse.access_token);
    const encryptedRefreshToken = tokenResponse.refresh_token
      ? encryptToken(tokenResponse.refresh_token)
      : null;

    // Parse granted scopes
    const grantedScopes = tokenResponse.scope.split(" ");

    // Check if Calendar credential already exists
    const existingCalendar = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.provider, "calendar")
        )
      )
      .limit(1);

    if (existingCalendar.length > 0) {
      // Update existing credential
      await db
        .update(integrationCredential)
        .set({
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          scopes: JSON.stringify(grantedScopes),
          status: "active",
          lastRefreshed: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, existingCalendar[0]!.id));

      logger.info("Updated Calendar credential", { userId });
    } else {
      // Create new credential
      await db.insert(integrationCredential).values({
        id: `${userId}_calendar_${Date.now()}`,
        userId,
        provider: "calendar",
        scope: "user",
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiresAt: expiresAt,
        scopes: JSON.stringify(grantedScopes),
        status: "active",
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      logger.info("Created Calendar credential", { userId });
    }

    return {
      success: true,
      redirectUrl: "/onboarding/integrations?connected=calendar",
    };
  } catch (error) {
    logger.error("Calendar OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: "/onboarding/integrations?error=connection_failed",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

