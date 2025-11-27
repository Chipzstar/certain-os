/**
 * Zoom OAuth provider implementation.
 * Handles user-level Zoom OAuth flows for meeting details access.
 */

import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { exchangeZoomCode, type OAuthCallbackParams, type OAuthCallbackResult } from "../oauth-utils";
import { encryptToken } from "~/server/crypto";
import { logger } from "~/lib/logger";
import { getUserTeamInfo } from "~/server/api/helpers/team-context";

/**
 * Handle Zoom OAuth callback.
 */
export async function handleZoomCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri, redirectTo } = params;

  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    const teamId = teamInfo?.teamId ?? null;

    if (!teamId) {
      logger.warn("User has no team assigned", { userId, provider: "zoom" });
    }

    // Exchange code for tokens
    const tokenResponse = await exchangeZoomCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Zoom", { userId, provider: "zoom" });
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

    // Check if Zoom credential already exists
    const existingZoom = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.provider, "zoom")
        )
      )
      .limit(1);

    if (existingZoom.length > 0) {
      // Update existing credential
      await db
        .update(integrationCredential)
        .set({
          teamId, // Update teamId in case it changed
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          scopes: JSON.stringify(grantedScopes),
          status: "active",
          lastRefreshed: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, existingZoom[0]!.id));

      logger.info("Updated Zoom credential", { userId, teamId });
    } else {
      // Create new credential
      await db.insert(integrationCredential).values({
        id: `${userId}_zoom_${Date.now()}`,
        userId,
        teamId, // Include teamId for user-scoped credential
        provider: "zoom",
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

      logger.info("Created Zoom credential", { userId, teamId });
    }

    return {
      success: true,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?connected=zoom`,
    };
  } catch (error) {
    logger.error("Zoom OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=connection_failed`,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

