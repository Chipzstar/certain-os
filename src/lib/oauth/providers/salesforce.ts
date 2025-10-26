/**
 * Salesforce OAuth provider implementation.
 * Handles company-level Salesforce OAuth flows.
 */

import { and, eq } from "drizzle-orm";
import { ONE_DAY_IN_MS } from "~/lib/constants";
import { logger } from "~/lib/logger";
import { exchangeSalesforceCode, type OAuthCallbackParamsWithPKCE, type OAuthCallbackResult } from "~/lib/oauth/oauth-utils";
import { getUserTeamInfo } from "~/server/api/helpers/team-context";
import { encryptToken } from "~/server/crypto";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";

type IntegrationCredential = typeof integrationCredential.$inferSelect;
/**
 * Check if company-level Salesforce integration already exists for the team.
 */
async function hasCompanySalesforceIntegration(teamId: string): Promise<IntegrationCredential | null> {
  const [existing] = await db
    .select()
    .from(integrationCredential)
    .where(
      and(
        eq(integrationCredential.teamId, teamId),
        eq(integrationCredential.provider, "salesforce"),
        eq(integrationCredential.scope, "company"),
      )
    )
    .limit(1);

  return existing ?? null;
}

/**
 * Handle Salesforce OAuth callback.
 * Creates company-level integration that can be shared across the team.
 */
export async function handleSalesforceCallback(
  params: OAuthCallbackParamsWithPKCE
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri, codeVerifier, redirectTo } = params;
  logger.debug("Salesforce OAuth callback", { userId, redirectUri, codeVerifier, redirectTo });
  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      logger.error("User is not part of any team", { userId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=no_team`,
        error: "User must be part of a team to connect Salesforce",
      };
    }

    const { teamId, isManager } = teamInfo;
    logger.debug("Team info", { teamId, isManager });

    // Only team managers can set up company-level Salesforce integration
    if (!isManager) {
      logger.error("Non-manager trying to connect Salesforce", { userId, teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=insufficient_permissions`,
        error: "Only team managers can connect Salesforce for the company",
      };
    }

    // Check if company-level Salesforce already exists
    const existingIntegration = await hasCompanySalesforceIntegration(teamId);

    // If the integration is active, return an error
    if (existingIntegration && existingIntegration.status === "active") {
      logger.warn("Company Salesforce integration already exists", { teamId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=already_connected`,
        error: "Salesforce is already connected for your company",
      };
    } 

    // Validate that we have the code verifier for PKCE
    if (!codeVerifier) {
      logger.error("Missing code verifier for Salesforce PKCE", { userId });
      return {
        success: false,
        redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=missing_code_verifier`,
        error: "Missing PKCE code verifier",
      };
    }

    logger.info("Validation for required parameters passed");

    // Exchange code for tokens
    const tokenResponse = await exchangeSalesforceCode(code, redirectUri, codeVerifier);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Salesforce", { userId, provider: "salesforce" });
    }

    // Encrypt tokens before storing
    const encryptedAccessToken = encryptToken(tokenResponse.access_token);
    const encryptedRefreshToken = tokenResponse.refresh_token
      ? encryptToken(tokenResponse.refresh_token)
      : null;

    // Parse granted scopes
    const grantedScopes = tokenResponse.scope.split(" ");

    // Store company-level credential if it doesn't exist
    if (!existingIntegration) {
      await db.insert(integrationCredential).values({
      id: `company_${teamId}_salesforce_${Date.now()}`,
      userId, // Manager who set it up
      teamId,
      companyId: teamId, // Use teamId as companyId for now
      provider: "salesforce",
      scope: "company",
      encryptedAccessToken,
      encryptedRefreshToken,
      tokenExpiresAt: new Date(Date.now() + ONE_DAY_IN_MS), // 24 hours
      scopes: JSON.stringify(grantedScopes),
      status: "active",
      metadata: JSON.stringify({
        instance_url: tokenResponse.instance_url,
        salesforce_user_id: tokenResponse.id,
        setup_by: userId,
        setup_at: new Date().toISOString(),
      }),
      lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else {
      // Update the existing integration
      await db.update(integrationCredential).set({
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiresAt: new Date(Date.now() + ONE_DAY_IN_MS), // 24 hours
        scopes: JSON.stringify(grantedScopes),
        status: "active",
        lastSyncedAt: new Date(),
        updatedAt: new Date(),
      }).where(eq(integrationCredential.id, existingIntegration.id));
    }

    logger.info("Salesforce integration created or updated", { userId, teamId });

    return {
      success: true,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?connected=salesforce`,
    };
  } catch (error) {
    logger.error("Salesforce OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=connection_failed`,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if a team has Salesforce access.
 */
export async function hasSalesforceAccess(teamId: string | null): Promise<boolean> {
  try {
    if (!teamId) {
      return false;
    }
    // Check if company-level Salesforce integration exists for the team
    const integration = await hasCompanySalesforceIntegration(teamId);
    return !!integration;
  } catch (error) {
    logger.error("Failed to check Salesforce access", { error, teamId });
    return false;
  }
}

/**
 * Get company-level Salesforce integration for a user's team.
 */
export async function getCompanySalesforceIntegration(userId: string) {
  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      return null;
    }

    // Get company-level Salesforce integration
    const integration = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.teamId, teamInfo.teamId),
          eq(integrationCredential.provider, "salesforce"),
          eq(integrationCredential.scope, "company"),
          eq(integrationCredential.status, "active")
        )
      )
      .limit(1);

    return integration.length > 0 ? integration[0] : null;
  } catch (error) {
    logger.error("Failed to get company Salesforce integration", { error, userId });
    return null;
  }
}
