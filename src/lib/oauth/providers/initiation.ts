/**
 * OAuth initiation handlers for each provider.
 * Generates OAuth authorization URLs.
 */

import { generateGoogleOAuthUrl, generateSalesforceOAuthUrl, generateSlackOAuthUrl, generateZoomOAuthUrl, generatePKCE } from "~/lib/oauth/oauth-utils";
import { env } from "~/env";

export interface OAuthInitiationParams {
  provider: string;
  redirectUri: string;
  state: string;
}

export interface OAuthInitiationResult {
  authUrl: string;
  codeVerifier?: string; // For PKCE support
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
 * Salesforce OAuth initiation handler.
 */
export function initiateSalesforceOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  // Generate PKCE parameters for Salesforce
  const { codeVerifier, codeChallenge } = generatePKCE();
  
  const authUrl = generateSalesforceOAuthUrl({
    clientId: env.SALESFORCE_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    scopes: ["api", "refresh_token", "id"],
    state: params.state,
    codeChallenge,
  });

  return { authUrl, codeVerifier };
}

/**
 * Slack OAuth initiation handler.
 */
export function initiateSlackOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  const authUrl = generateSlackOAuthUrl({
    clientId: env.SLACK_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    // Bot scopes - permissions for the bot token
    scopes: [
      "chat:write",       // Send messages as bot
      "chat:write.public", // Send messages to public channels
      "users:read",       // View users in workspace
      "users:read.email", // View email addresses of users
      "groups:write",     // Manage private channels
      "im:write",         // Start direct messages
      "mpim:write",       // Start group direct messages
      "team:read",        // View team information
    ],
    // User scopes - permissions for the user token
    userScopes: [
      "channels:write",   // Create and manage channels as the user
    ],
    state: params.state,
  });

  return { authUrl };
}

/**
 * Zoom OAuth initiation handler.
 */
export function initiateZoomOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  const authUrl = generateZoomOAuthUrl({
    clientId: env.ZOOM_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    state: params.state,
  });

  return { authUrl };
}

/**
 * Generate Salesloft OAuth authorization URL.
 * 
 * @param config - OAuth configuration
 * @returns Authorization URL
 */
function generateSalesloftOAuthUrl(config: {
  clientId: string;
  redirectUri: string;
  state: string;
}): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    state: config.state,
  });

  return `https://accounts.salesloft.com/oauth/authorize?${params.toString()}`;
}

/**
 * Salesloft OAuth initiation handler.
 */
export function initiateSalesloftOAuth(
  params: OAuthInitiationParams
): OAuthInitiationResult {
  const authUrl = generateSalesloftOAuthUrl({
    clientId: env.SALESLOFT_OAUTH_CLIENT_ID,
    redirectUri: params.redirectUri,
    state: params.state,
  });

  return { authUrl };
}

/**
 * Registry of OAuth initiation handlers.
 */
export const oauthInitiationHandlers: Record<string, OAuthInitiationHandler> = {
  gmail: initiateGmailOAuth,
  calendar: initiateCalendarOAuth,
  salesforce: initiateSalesforceOAuth,
  slack: initiateSlackOAuth,
  zoom: initiateZoomOAuth,
  salesloft: initiateSalesloftOAuth,
  // Add more providers here as they're implemented:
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

