/**
 * Salesloft OAuth provider implementation.
 * Handles company-level Salesloft OAuth flows for call data synchronization.
 */

import { and, eq } from "drizzle-orm";
import { logger } from "~/lib/logger";
import { exchangeSalesloftCode, type OAuthCallbackParams, type OAuthCallbackResult } from "~/lib/oauth/oauth-utils";
import {
  createWebhookSubscription,
  generateCallbackToken,
} from "~/lib/salesloft-webhook-client";
import { getUserTeamInfo } from "~/server/api/helpers/team-context";
import { encryptToken } from "~/server/crypto";
import { db } from "~/server/db";
import { integrationCredential, user } from "~/server/db/schema";
import { env } from "~/env";

/**
 * Check if company-level Salesloft integration already exists for the team.
 */
async function hasCompanySalesloftIntegration(teamId: string): Promise<boolean> {
  const existing = await db
    .select()
    .from(integrationCredential)
    .where(
      and(
        eq(integrationCredential.teamId, teamId),
        eq(integrationCredential.provider, "salesloft"),
        eq(integrationCredential.scope, "company"),
        eq(integrationCredential.status, "active")
      )
    )
    .limit(1);

  return existing.length > 0;
}

/**
 * Handle Salesloft OAuth callback.
 * Creates company-level integration that can be shared across the team.
 */
export async function handleSalesloftCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri, redirectTo } = params;
  logger.debug("Salesloft OAuth callback", { userId, redirectUri, redirectTo });
  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      logger.error("User is not part of any team", { userId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=no_team`,
        error: "User must be part of a team to connect Salesloft",
      };
    }

    const { teamId, isManager } = teamInfo;
    logger.debug("Team info", { teamId, isManager });

    // Only team managers can set up company-level Salesloft integration
    if (!isManager) {
      logger.error("Non-manager trying to connect Salesloft", { userId, teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=insufficient_permissions`,
        error: "Only team managers can connect Salesloft for the company",
      };
    }

    // Check if company-level Salesloft already exists
    const existingIntegration = await hasCompanySalesloftIntegration(teamId);
    if (existingIntegration) {
      logger.warn("Company Salesloft integration already exists", { teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=already_connected`,
        error: "Salesloft is already connected for your company",
      };
    }

    logger.info("Validation for required parameters passed");

    // Exchange code for tokens
    const tokenResponse = await exchangeSalesloftCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Salesloft", { userId, provider: "salesloft" });
    }

    // Encrypt tokens before storing
    const encryptedAccessToken = encryptToken(tokenResponse.access_token);
    const encryptedRefreshToken = tokenResponse.refresh_token
      ? encryptToken(tokenResponse.refresh_token)
      : null;

    // Parse granted scopes
    const grantedScopes = tokenResponse.scope.split(" ");

    // Calculate token expiration (typically 2 hours for Salesloft)
    const expiresAt = new Date(Date.now() + tokenResponse.expires_in * 1000);

    // Generate callback token and create webhook subscriptions
    const callbackToken = generateCallbackToken();
    const callbackUrl = `${env.BETTER_AUTH_URL}/api/webhooks/salesloft`;
    const webhookSubscriptions: Record<
      string,
      { id: number; callback_token: string }
    > = {};

    // Create webhook subscriptions for call data record events and transcript events
    const eventTypes = [
      "call_data_record_created",
      "call_data_record_updated",
      "conversation_transcript_created",
    ] as const;

    for (const eventType of eventTypes) {
      try {
        const subscription = await createWebhookSubscription(
          tokenResponse.access_token,
          {
            callback_url: callbackUrl,
            callback_token: callbackToken,
            event_type: eventType,
          }
        );
        webhookSubscriptions[eventType] = {
          id: subscription.id,
          callback_token: callbackToken,
        };
        logger.info("Webhook subscription created", {
          eventType,
          subscriptionId: subscription.id,
          teamId,
        });
      } catch (error) {
        // Log error but don't fail OAuth - webhooks can be set up later
        logger.error("Failed to create webhook subscription", {
          eventType,
          error: error instanceof Error ? error.message : String(error),
          teamId,
        });
      }
    }

    // Store company-level credential with webhook subscription metadata
    await db.insert(integrationCredential).values({
      id: `company_${teamId}_salesloft_${Date.now()}`,
      userId, // Manager who set it up
      teamId,
      companyId: teamId, // Use teamId as companyId for now
      provider: "salesloft",
      scope: "company",
      encryptedAccessToken,
      encryptedRefreshToken,
      tokenExpiresAt: expiresAt,
      scopes: JSON.stringify(grantedScopes),
      status: "active",
      metadata: JSON.stringify({
        setup_by: userId,
        setup_at: new Date().toISOString(),
        webhook_subscriptions: webhookSubscriptions,
      }),
      lastSyncedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    logger.info("Salesloft integration created or updated", {
      userId,
      teamId,
      webhookSubscriptionsCreated: Object.keys(webhookSubscriptions).length,
    });

    return {
      success: true,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?connected=salesloft`,
    };
  } catch (error) {
    logger.error("Salesloft OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=connection_failed`,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if a team has Salesloft access.
 */
export async function hasSalesloftAccess(teamId: string | null): Promise<boolean> {
  try {
    if (!teamId) {
      return false;
    }
    // Check if company-level Salesloft integration exists for the team
    return await hasCompanySalesloftIntegration(teamId);
  } catch (error) {
    logger.error("Failed to check Salesloft access", { error, teamId });
    return false;
  }
}

/**
 * Get company-level Salesloft integration for a team.
 */
export async function getTeamSalesloftIntegration(teamId: string) {
  try {
    // Get company-level Salesloft integration
    const integration = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.teamId, teamId),
          eq(integrationCredential.provider, "salesloft"),
          eq(integrationCredential.scope, "company"),
          eq(integrationCredential.status, "active")
        )
      )
      .limit(1);

    return integration.length > 0 ? integration[0] : null;
  } catch (error) {
    logger.error("Failed to get team Salesloft integration", { error, teamId });
    return null;
  }
}

/**
 * Lookup Salesloft user by email using the company access token.
 * 
 * @param accessToken - The decrypted Salesloft access token
 * @param email - The user's email address
 * @returns Salesloft user ID or null if not found
 */
export async function lookupSalesloftUserByEmail(
  accessToken: string,
  email: string
): Promise<string | null> {
  try {
    const response = await fetch(
      `https://api.salesloft.com/v2/users?emails=${email}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      logger.error("Salesloft user lookup request failed", { 
        email, 
        status: response.status,
        statusText: response.statusText 
      });
      return null;
    }

    const data: unknown = await response.json();
    const result = data as { 
      data?: Array<{ id: number; email: string }>; 
      metadata?: { total_count: number };
    };

    if (!result.data || result.data.length === 0) {
      logger.info("No Salesloft user found for email", { email });
      return null;
    }

    // Find exact match (case-insensitive)
    const matchedUser = result.data.find(
      u => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!matchedUser) {
      logger.info("No exact email match found in Salesloft", { email });
      return null;
    }

    logger.info("Salesloft user lookup successful", { 
      email, 
      userId: matchedUser.id 
    });
    return matchedUser.id.toString();
  } catch (error) {
    logger.error("Error looking up Salesloft user", { error, email });
    return null;
  }
}

/**
 * Check if a user has linked their Salesloft user ID.
 */
export async function hasSalesloftUserIdLinked(userId: string): Promise<boolean> {
  try {
    const userData = await db
      .select({ metadata: user.metadata })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!userData[0]?.metadata) {
      return false;
    }

    const metadata = JSON.parse(userData[0].metadata) as Record<string, unknown>;
    return !!metadata.salesloft_user_id;
  } catch (error) {
    logger.error("Failed to check if user has Salesloft user ID", { error, userId });
    return false;
  }
}

