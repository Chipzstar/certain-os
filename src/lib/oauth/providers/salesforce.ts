/**
 * Salesforce OAuth provider implementation.
 * Handles company-level Salesforce OAuth flows.
 */

import { db } from "~/server/db";
import { integrationCredential, team, teamMember } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { env } from "~/env";
import { encryptToken } from "~/server/crypto";
import { logger } from "~/lib/logger";
import type { OAuthCallbackParams, OAuthCallbackResult } from "./index";

interface SalesforceTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
  token_type: string;
  instance_url: string;
  id: string;
}

/**
 * Exchange Salesforce OAuth authorization code for tokens.
 */
async function exchangeSalesforceCode(
  code: string,
  redirectUri: string
): Promise<SalesforceTokenResponse> {
  const params = new URLSearchParams({
    code,
    client_id: env.SALESFORCE_OAUTH_CLIENT_ID,
    client_secret: env.SALESFORCE_OAUTH_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  // Use login.salesforce.com for token exchange
  const response = await fetch("https://login.salesforce.com/services/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Salesforce token exchange failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as SalesforceTokenResponse;
}

/**
 * Get user's team information to determine company-level sharing.
 */
async function getUserTeamInfo(userId: string): Promise<{ teamId: string; isManager: boolean } | null> {
  const teamInfo = await db
    .select({
      teamId: teamMember.teamId,
      managerId: team.managerId,
    })
    .from(teamMember)
    .innerJoin(team, eq(teamMember.teamId, team.id))
    .where(eq(teamMember.userId, userId))
    .limit(1);

  if (teamInfo.length === 0) {
    return null;
  }

  const { teamId, managerId } = teamInfo[0]!;
  return {
    teamId,
    isManager: managerId === userId,
  };
}

/**
 * Check if company-level Salesforce integration already exists for the team.
 */
async function hasCompanySalesforceIntegration(teamId: string): Promise<boolean> {
  const existing = await db
    .select()
    .from(integrationCredential)
    .where(
      and(
        eq(integrationCredential.teamId, teamId),
        eq(integrationCredential.provider, "salesforce"),
        eq(integrationCredential.scope, "company"),
        eq(integrationCredential.status, "active")
      )
    )
    .limit(1);

  return existing.length > 0;
}

/**
 * Handle Salesforce OAuth callback.
 * Creates company-level integration that can be shared across the team.
 */
export async function handleSalesforceCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri } = params;

  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      logger.error("User not in any team", { userId });
      return {
        success: false,
        redirectUrl: "/onboarding/integrations?error=no_team",
        error: "User must be part of a team to connect Salesforce",
      };
    }

    const { teamId, isManager } = teamInfo;

    // Only team managers can set up company-level Salesforce integration
    if (!isManager) {
      logger.error("Non-manager trying to connect Salesforce", { userId, teamId });
      return {
        success: false,
        redirectUrl: "/onboarding/integrations?error=insufficient_permissions",
        error: "Only team managers can connect Salesforce for the company",
      };
    }

    // Check if company-level Salesforce already exists
    const existingIntegration = await hasCompanySalesforceIntegration(teamId);
    if (existingIntegration) {
      logger.warn("Company Salesforce integration already exists", { teamId });
      return {
        success: false,
        redirectUrl: "/onboarding/integrations?error=already_connected",
        error: "Salesforce is already connected for your company",
      };
    }

    // Exchange code for tokens
    const tokenResponse = await exchangeSalesforceCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received from Salesforce", { userId, provider: "salesforce" });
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

    // Store company-level credential
    await db.insert(integrationCredential).values({
      id: `company_${teamId}_salesforce_${Date.now()}`,
      userId, // Manager who set it up
      teamId,
      companyId: teamId, // Use teamId as companyId for now
      provider: "salesforce",
      scope: "company",
      encryptedAccessToken,
      encryptedRefreshToken,
      tokenExpiresAt: expiresAt,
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

    logger.info("Created company-level Salesforce credential", { userId, teamId });

    return {
      success: true,
      redirectUrl: "/onboarding/integrations?connected=salesforce",
    };
  } catch (error) {
    logger.error("Salesforce OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: "/onboarding/integrations?error=connection_failed",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if a user has access to company-level Salesforce integration.
 */
export async function hasSalesforceAccess(userId: string): Promise<boolean> {
  try {
    // Get user's team information
    const teamInfo = await getUserTeamInfo(userId);
    if (!teamInfo) {
      return false;
    }

    // Check if company-level Salesforce integration exists for the team
    return await hasCompanySalesforceIntegration(teamInfo.teamId);
  } catch (error) {
    logger.error("Failed to check Salesforce access", { error, userId });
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
