/**
 * OAuth initiation handlers for each provider.
 * Generates OAuth authorization URLs.
 */

import { generateGoogleOAuthUrl } from "~/lib/oauth/oauth-utils";
import { env } from "~/env";

export interface OAuthInitiationParams {
  provider: string;
  redirectUri: string;
  state: string;
}

export interface OAuthInitiationResult {
  authUrl: string;
}

/**
 * OAuth initiation handler function type.
 */
export type OAuthInitiationHandler = (
  params: OAuthInitiationParams
) => OAuthInitiationResult;

/**
 * Gmail OAuth initiation handler.
 */
export function initiateGmailOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  const authUrl = generateGoogleOAuthUrl({
    clientId: env.GOOGLE_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    scopes: [
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/gmail.modify",
      "https://www.googleapis.com/auth/gmail.compose"
    ],
    state: params.state,
    accessType: "offline",
    prompt: "consent",
  });

  return { authUrl };
}

/**
 * Calendar OAuth initiation handler.
 */
export function initiateCalendarOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  const authUrl = generateGoogleOAuthUrl({
    clientId: env.GOOGLE_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    scopes: [
      "https://www.googleapis.com/auth/calendar.readonly",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/calendar.events",
    ],
    state: params.state,
    accessType: "offline",
    prompt: "consent",
  });

  return { authUrl };
}

/**
 * Registry of OAuth initiation handlers.
 */
export const oauthInitiationHandlers: Record<string, OAuthInitiationHandler> = {
  gmail: initiateGmailOAuth,
  calendar: initiateCalendarOAuth,
  // Add more providers here as they're implemented:
  // salesforce: initiateSalesforceOAuth,
  // slack: initiateSlackOAuth,
  // hubspot: initiateHubspotOAuth,
};

/**
 * Check if a provider has an initiation handler.
 */
export function hasInitiationHandler(provider: string): boolean {
  return provider in oauthInitiationHandlers;
}

/**
 * Get the initiation handler for a specific provider.
 */
export function getInitiationHandler(
  provider: string
): OAuthInitiationHandler | null {
  return oauthInitiationHandlers[provider] ?? null;
}

