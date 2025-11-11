/**
 * Background token refresh service.
 * Automatically refreshes OAuth tokens before they expire.
 */

import { db } from "~/server/db";
import { z } from "zod";
import { integrationCredential } from "~/server/db/schema";
import { eq, and, lt } from "drizzle-orm";
import { refreshGoogleToken, refreshSalesforceToken, refreshZoomToken, refreshSalesloftToken } from "~/lib/oauth/oauth-utils";
import { encryptToken, decryptToken } from "~/server/crypto";
import { logger } from "~/lib/logger";
import { ONE_HOUR_IN_MS } from "~/lib/constants";
import { IntegrationIdSchema } from "../validators/integrations";

/**
 * Update a credential after a token refresh.
 * 
 * @param credential - The credential to update
 * @param newAccessToken - The new access token
 * @param newRefreshToken - The new refresh token
 * @param expiresIn - The new expiration time in seconds
 * @returns true if updated successfully, false otherwise
 */
export async function updateCredentialAfterRefresh({
  credential,
  newAccessToken,
  newRefreshToken,
  expiresIn,
}: {
  credential: typeof integrationCredential.$inferSelect,
  newAccessToken: string,
  newRefreshToken: string | null,
  expiresIn: number,
}): Promise<boolean> {
  // Encrypt new tokens
  const encryptedAccessToken = encryptToken(newAccessToken);
  const encryptedRefreshToken = newRefreshToken
    ? encryptToken(newRefreshToken)
    : credential.encryptedRefreshToken; // Keep old refresh token if no new one

  // Calculate new expiration
  const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);

  // Update credential in database
  await db
    .update(integrationCredential)
    .set({
      encryptedAccessToken,
      encryptedRefreshToken,
      tokenExpiresAt,
      lastRefreshed: new Date(),
      updatedAt: new Date(),
      status: "active",
    })
    .where(eq(integrationCredential.id, credential.id));

  logger.info("Token refreshed successfully", {
    credentialId: credential.id,
    provider: credential.provider,
    userId: credential.userId,
  });

  return true;
}

/**
 * Refresh a single credential if it's expiring soon.
 * 
 * @param credential - The credential to refresh
 * @returns true if refreshed successfully, false otherwise
 */
export async function refreshCredential(
  credential: typeof integrationCredential.$inferSelect
): Promise<boolean> {
  try {
    // Check if credential has a refresh token
    if (!credential.encryptedRefreshToken) {
      logger.warn("No refresh token available", {
        credentialId: credential.id,
        provider: credential.provider,
      });
      return false;
    }

    // Decrypt the refresh token
    const refreshToken = decryptToken(credential.encryptedRefreshToken);

    let newAccessToken: string;
    let newRefreshToken: string | null = null;
    let expiresIn: number;

    // Refresh based on provider
    switch (credential.provider) {
      case "gmail":
      case "calendar": {
        // Use Google token refresh
        const tokenResponse = await refreshGoogleToken(refreshToken);
        newAccessToken = tokenResponse.access_token;
        // Google may return a new refresh token
        if (tokenResponse.refresh_token) {
          newRefreshToken = tokenResponse.refresh_token;
        }
        expiresIn = tokenResponse.expires_in;
        break;
      }

      case "salesforce": {
        // Use Salesforce token refresh
        const tokenResponse = await refreshSalesforceToken(refreshToken);
        newAccessToken = tokenResponse.access_token;
        // Salesforce may return a new refresh token
        if (tokenResponse.refresh_token) {
          newRefreshToken = tokenResponse.refresh_token;
        }
        expiresIn = ONE_HOUR_IN_MS * 2;
        break;
      }

      case "zoom": {
        // Use Zoom token refresh
        const tokenResponse = await refreshZoomToken(refreshToken);
        newAccessToken = tokenResponse.access_token;
        // Zoom returns a new refresh token
        if (tokenResponse.refresh_token) {
          newRefreshToken = tokenResponse.refresh_token;
        }
        expiresIn = tokenResponse.expires_in;
        break;
      }

      case "salesloft": {
        // Use Salesloft token refresh
        const tokenResponse = await refreshSalesloftToken(refreshToken);
        newAccessToken = tokenResponse.access_token;
        // Salesloft returns a new refresh token
        if (tokenResponse.refresh_token) {
          newRefreshToken = tokenResponse.refresh_token;
        }
        expiresIn = tokenResponse.expires_in;
        break;
      }

      case "slack": {
        // Slack bot tokens don't expire, no refresh needed
        logger.info("Slack bot tokens are long-lived, no refresh needed");
        return true;
      }

      case "hubspot": {
        // TODO: Implement HubSpot token refresh
        logger.warn("HubSpot token refresh not yet implemented");
        return false;
      }

      default:
        logger.error("Unknown provider", { provider: credential.provider });
        return false;
    }

    return await updateCredentialAfterRefresh({
      credential,
      newAccessToken,
      newRefreshToken,
      expiresIn,
    });
  } catch (error) {
    logger.error("Token refresh failed", {
      credentialId: credential.id,
      provider: credential.provider,
      error,
    });

    // Mark credential as expired
    await db
      .update(integrationCredential)
      .set({
        status: "expired",
        updatedAt: new Date(),
      })
      .where(eq(integrationCredential.id, credential.id));

    return false;
  }
}

/**
 * Refresh all credentials that are expiring within the buffer time.
 * This should be called periodically (e.g., every 15 minutes via cron).
 * 
 * @param bufferMinutes - Refresh tokens expiring within this many minutes (default: 5)
 */
export async function refreshExpiringTokens(
  bufferMinutes = 5
): Promise<void> {
  try {
    const expiryThreshold = new Date(Date.now() + bufferMinutes * 60 * 1000);

    // Find all credentials expiring soon that have refresh tokens
    const expiringCredentials = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          lt(integrationCredential.tokenExpiresAt, expiryThreshold)
        )
      );

    logger.info("Checking expiring tokens", {
      count: expiringCredentials.length,
      threshold: expiryThreshold,
    });

    // Refresh each credential
    const results = await Promise.allSettled(
      expiringCredentials.map((cred) => refreshCredential(cred))
    );

    // Count successes and failures
    const successes = results.filter(
      (r) => r.status === "fulfilled" && r.value
    ).length;
    const failures = results.length - successes;

    logger.info("Token refresh batch completed", {
      total: results.length,
      successes,
      failures,
    });
  } catch (error) {
    logger.error("Token refresh batch failed", { error });
  }
}

/**
 * Refresh a specific user's credentials for a provider.
 * Useful for on-demand refresh when an API call fails with auth error.
 * 
 * @param userId - The user ID
 * @param provider - The provider
 * @returns true if refreshed successfully
 */
export async function refreshUserToken(
  userId: string,
  provider: z.infer<typeof IntegrationIdSchema>
): Promise<boolean> {
  try {
    // Find the user's credential for this provider
    const credentials = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.provider, provider),
          eq(integrationCredential.status, "active")
        )
      )
      .limit(1);

    if (credentials.length === 0) {
      logger.warn("No credential found for user", { userId, provider });
      return false;
    }

    return await refreshCredential(credentials[0]!);
  } catch (error) {
    logger.error("User token refresh failed", { userId, provider, error });
    return false;
  }
}


