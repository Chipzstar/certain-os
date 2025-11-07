/**
 * Slack OAuth provider implementation.
 * Handles company-level Slack OAuth flows.
 */

import { and, eq } from "drizzle-orm";
import { logger } from "~/lib/logger";
import { exchangeSlackCode, type OAuthCallbackResult, type OAuthCallbackParams } from "~/lib/oauth/oauth-utils";
import { getUserTeamInfo } from "~/server/api/helpers/team-context";
import { encryptToken } from "~/server/crypto";
import { db } from "~/server/db";
import { integrationCredential, user } from "~/server/db/schema";

/**
 * Check if company-level Slack integration already exists for the team.
 */
async function hasCompanySlackIntegration(teamId: string): Promise<boolean> {
  const existing = await db
    .select()
    .from(integrationCredential)
    .where(
      and(
        eq(integrationCredential.teamId, teamId),
        eq(integrationCredential.provider, "slack"),
        eq(integrationCredential.scope, "company"),
        eq(integrationCredential.status, "active")
      )
    )
    .limit(1);

  return existing.length > 0;
}

/**
 * Handle Slack OAuth callback.
 * Creates company-level integration that can be shared across the team.
 */
export async function handleSlackCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri, redirectTo } = params;

  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      logger.error("User is not part of any team", { userId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=no_team`,
        error: "User must be part of a team to connect Slack",
      };
    }

    const { teamId, isManager } = teamInfo;

    // Only team managers can set up company-level Slack integration
    if (!isManager) {
      logger.error("Non-manager trying to connect Slack", { userId, teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=insufficient_permissions`,
        error: "Only team managers can connect Slack for the company",
      };
    }

    // Check if company-level Slack already exists
    const existingIntegration = await hasCompanySlackIntegration(teamId);
    if (existingIntegration) {
      logger.warn("Company Slack integration already exists", { teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=already_connected`,
        error: "Slack is already connected for your company",
      };
    }

    logger.info("Validation for required parameters passed");

    // Exchange code for tokens
    const tokenResponse = await exchangeSlackCode(code, redirectUri);

    // Encrypt bot token before storing
    const encryptedAccessToken = encryptToken(tokenResponse.access_token);

    // Encrypt user token if provided (for user scopes like channels:write)
    const encryptedUserToken = tokenResponse.authed_user?.access_token
      ? encryptToken(tokenResponse.authed_user.access_token)
      : null;

    // Parse granted scopes
    const grantedBotScopes = tokenResponse.scope.split(",");
    const grantedUserScopes = tokenResponse.authed_user?.scope?.split(",") ?? [];

    // Store company-level credential
    await db.insert(integrationCredential).values({
      id: `company_${teamId}_slack_${Date.now()}`,
      userId, // Manager who set it up
      teamId,
      companyId: teamId, // Use teamId as companyId for now
      provider: "slack",
      scope: "company",
      encryptedAccessToken, // Bot token
      encryptedRefreshToken: null, // Slack bot tokens don't expire
      tokenExpiresAt: null, // Bot tokens are long-lived
      scopes: JSON.stringify(grantedBotScopes),
      status: "active",
      metadata: JSON.stringify({
        workspace_id: tokenResponse.team.id,
        workspace_name: tokenResponse.team.name,
        bot_user_id: tokenResponse.bot_user_id,
        app_id: tokenResponse.app_id,
        authed_user_id: tokenResponse.authed_user?.id,
        user_scopes: grantedUserScopes,
        encrypted_user_token: encryptedUserToken, // User token (if user scopes were granted)
        setup_by: userId,
        setup_at: new Date().toISOString(),
      }),
      lastSyncedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    logger.info("Created company-level Slack credential", { userId, teamId });

    return {
      success: true,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?connected=slack`,
    };
  } catch (error) {
    logger.error("Slack OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=connection_failed`,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if a team has Slack access.
 */
export async function hasSlackAccess(teamId: string | null): Promise<boolean> {
  try {
    if (!teamId) {
      return false;
    }
    // Check if company-level Slack integration exists for the team
    return await hasCompanySlackIntegration(teamId);
  } catch (error) {
    logger.error("Failed to check Slack access", { error, teamId });
    return false;
  }
}

/**
 * Get company-level Slack integration for a team.
 */
export async function getTeamSlackIntegration(teamId: string) {
  try {
    // Get company-level Slack integration
    const integration = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.teamId, teamId),
          eq(integrationCredential.provider, "slack"),
          eq(integrationCredential.scope, "company"),
          eq(integrationCredential.status, "active")
        )
      )
      .limit(1);

    return integration.length > 0 ? integration[0] : null;
  } catch (error) {
    logger.error("Failed to get team Slack integration", { error, teamId });
    return null;
  }
}

/**
 * Lookup Slack user by email using the company bot token.
 * 
 * @param botToken - The decrypted Slack bot token
 * @param email - The user's email address
 * @returns Slack user ID or null if not found
 */
export async function lookupSlackUserByEmail(
  botToken: string,
  email: string
): Promise<string | null> {
  try {
    const response = await fetch(
      `https://slack.com/api/users.lookupByEmail?email=${encodeURIComponent(email)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${botToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data: unknown = await response.json();
    const result = data as { ok: boolean; user?: { id: string }; error?: string };

    if (!result.ok) {
      logger.error("Slack user lookup failed", { email, error: result.error });
      return null;
    }
    logger.info("Slack user lookup successful", { email, result });
    return result.user?.id ?? null;
  } catch (error) {
    logger.error("Error looking up Slack user", { error, email });
    return null;
  }
}

/**
 * Check if a user has linked their Slack user ID.
 */
export async function hasSlackUserIdLinked(userId: string): Promise<boolean> {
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
    return !!metadata.slack_user_id;
  } catch (error) {
    logger.error("Failed to check if user has Slack user ID", { error, userId });
    return false;
  }
}

