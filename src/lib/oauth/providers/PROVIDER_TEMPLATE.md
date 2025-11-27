# OAuth Provider Template

This template shows how to add a new OAuth provider to the system.

## Step 1: Create Provider Handler File

Create a new file: `src/lib/oauth/providers/[provider-name].ts`

```typescript
/**
 * [Provider Name] OAuth provider implementation.
 */

import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { encryptToken } from "~/server/crypto";
import { logger } from "~/lib/logger";
import { getUserTeamInfo } from "~/server/api/helpers/team-context";
import type { OAuthCallbackParams, OAuthCallbackResult } from "./index";

/**
 * Exchange authorization code for tokens.
 * Implement this based on the provider's OAuth documentation.
 */
async function exchangeProviderCode(
  code: string,
  redirectUri: string
): Promise<{
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
}> {
  // TODO: Implement token exchange
  // Example:
  const params = new URLSearchParams({
    code,
    client_id: process.env.PROVIDER_CLIENT_ID!,
    client_secret: process.env.PROVIDER_CLIENT_SECRET!,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch("https://provider.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Provider token exchange failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    scope: string;
  };
}

/**
 * Handle [Provider] OAuth callback.
 */
export async function handleProviderCallback(
  params: OAuthCallbackParams
): Promise<OAuthCallbackResult> {
  const { code, userId, redirectUri, redirectTo } = params;

  try {
    // Get user's team information (CRITICAL: Always include for user-scoped integrations!)
    const teamInfo = await getUserTeamInfo(userId);
    const teamId = teamInfo?.teamId ?? null;

    if (!teamId) {
      logger.warn("User has no team assigned", { userId, provider: "provider-name" });
    }

    // Exchange code for tokens
    const tokenResponse = await exchangeProviderCode(code, redirectUri);

    if (!tokenResponse.refresh_token) {
      logger.warn("No refresh token received", { userId, provider: "provider-name" });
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

    // Check if credential already exists
    const existing = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.provider, "provider-name")
        )
      )
      .limit(1);

    if (existing.length > 0) {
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
        .where(eq(integrationCredential.id, existing[0]!.id));

      logger.info("Updated provider credential", { userId, teamId });
    } else {
      // Create new credential
      await db.insert(integrationCredential).values({
        id: `${userId}_provider-name_${Date.now()}`,
        userId,
        teamId, // CRITICAL: Always include teamId for user-scoped credentials!
        provider: "provider-name",
        scope: "user", // or "team" or "company"
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiresAt: expiresAt,
        scopes: JSON.stringify(grantedScopes),
        status: "active",
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      logger.info("Created provider credential", { userId, teamId });
    }

    return {
      success: true,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?connected=provider-name`,
    };
  } catch (error) {
    logger.error("Provider OAuth callback failed", { error, userId });
    return {
      success: false,
      redirectUrl: `${redirectTo ?? "/onboarding/integrations"}?error=connection_failed`,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

## Step 2: Add Initiation Handler

In `src/lib/oauth/providers/initiation.ts`, add:

```typescript
/**
 * [Provider] OAuth initiation handler.
 */
export function initiateProviderOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  // Build OAuth URL based on provider's documentation
  const authParams = new URLSearchParams({
    client_id: env.PROVIDER_CLIENT_ID,
    redirect_uri: params.redirectUri,
    response_type: "code",
    scope: "required_scope_1 required_scope_2",
    state: params.state,
    // Add any provider-specific parameters
  });

  const authUrl = `https://provider.com/oauth/authorize?${authParams.toString()}`;

  return { authUrl };
}
```

## Step 3: Register in Provider Registry

In `src/lib/oauth/providers/index.ts`, add:

```typescript
import { handleProviderCallback } from "./provider-name";

export const oauthProviders: Record<string, OAuthProviderHandler> = {
  gmail: handleGmailCallback,
  calendar: handleCalendarCallback,
  "provider-name": handleProviderCallback, // Add this line
};
```

In `src/lib/oauth/providers/initiation.ts`, add:

```typescript
export const oauthInitiationHandlers: Record<string, OAuthInitiationHandler> = {
  gmail: initiateGmailOAuth,
  calendar: initiateCalendarOAuth,
  "provider-name": initiateProviderOAuth, // Add this line
};
```

## Step 4: Add Environment Variables

In `src/env.js`, add:

```typescript
server: {
  // ... existing vars
  PROVIDER_CLIENT_ID: z.string(),
  PROVIDER_CLIENT_SECRET: z.string(),
},

runtimeEnv: {
  // ... existing vars
  PROVIDER_CLIENT_ID: process.env.PROVIDER_CLIENT_ID,
  PROVIDER_CLIENT_SECRET: process.env.PROVIDER_CLIENT_SECRET,
},
```

## Step 5: Update Database Schema (if needed)

In `src/server/db/schema.ts`, add provider to enum:

```typescript
provider: text("provider", { 
  enum: ["gmail", "calendar", "salesforce", "slack", "hubspot", "provider-name"] 
}).notNull(),
```

## Step 6: Add to Token Refresh Service

In `src/server/services/token-refresh.ts`, add refresh logic:

```typescript
case "provider-name": {
  // Implement token refresh for this provider
  const tokenResponse = await refreshProviderToken(refreshToken);
  newAccessToken = tokenResponse.access_token;
  if (tokenResponse.refresh_token) {
    newRefreshToken = tokenResponse.refresh_token;
  }
  expiresIn = tokenResponse.expires_in;
  break;
}
```

## Step 7: Test

1. Add provider to frontend integration list
2. Test OAuth initiation
3. Test OAuth callback
4. Test token refresh
5. Verify tokens are encrypted
6. Test reconnection flow

## That's It!

The modular architecture means you only need to:
1. Create provider-specific handler
2. Register it in the registry
3. Add environment variables

The route handlers automatically pick up the new provider without any changes needed!

