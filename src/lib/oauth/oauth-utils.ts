/**
 * OAuth utility functions for state management and URL generation.
 */

import crypto from "crypto";
import { env } from "~/env";
import { logger } from "../logger";

export interface OAuthState {
  provider: string;
  userId: string;
  timestamp: number;
  nonce: string;
  redirectTo?: string; // Where to redirect after successful OAuth
  codeVerifier?: string; // PKCE code verifier for Salesforce
}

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
  redirectTo?: string; // Where to redirect after successful OAuth
}

// Extend OAuthCallbackParams to include PKCE support
export interface OAuthCallbackParamsWithPKCE extends OAuthCallbackParams {
  codeVerifier?: string;
}

/**
 * Generate a secure OAuth state parameter.
 * State is used for CSRF protection and to pass data through the OAuth flow.
 * 
 * @param userId - The current user's ID
 * @param provider - The OAuth provider (e.g., 'google', 'salesforce')
 * @param redirectTo - Optional redirect destination after OAuth success
 * @param codeVerifier - Optional PKCE code verifier for Salesforce
 * @returns Base64url encoded state string
 */
export function generateOAuthState(userId: string, provider: string, redirectTo?: string, codeVerifier?: string): string {
  const state: OAuthState = {
    provider,
    userId,
    timestamp: Date.now(),
    nonce: crypto.randomBytes(16).toString("hex"),
    redirectTo,
    codeVerifier,
  };
  logger.info("OAuth state", { state });
  // Encode state as base64url JSON
  return Buffer.from(JSON.stringify(state)).toString("base64url");
}

/**
 * Verify and decode an OAuth state parameter.
 * 
 * @param stateParam - The state parameter from OAuth callback
 * @returns Decoded state object or null if invalid
 */
export function verifyOAuthState(stateParam: string): OAuthState | null {
  try {
    const decoded = Buffer.from(stateParam, "base64url").toString("utf8");
    const state = JSON.parse(decoded) as OAuthState;

    // Verify required fields
    if (!state.provider || !state.userId || !state.timestamp || !state.nonce) {
      return null;
    }

    // Check if state is too old (15 minutes)
    const maxAge = 15 * 60 * 1000;
    if (Date.now() - state.timestamp > maxAge) {
      console.warn("OAuth state expired");
      return null;
    }

    return state;
  } catch (error) {
    console.error("Failed to verify OAuth state:", error);
    return null;
  }
}

interface GoogleOAuthConfig {
  clientId: string;
  redirectUri: string;
  scopes: string[];
  state: string;
  accessType?: "online" | "offline";
  prompt?: "none" | "consent" | "select_account";
}

/**
 * Generate Google OAuth authorization URL.
 * 
 * @param config - OAuth configuration
 * @returns Authorization URL
 */
export function generateGoogleOAuthUrl(config: GoogleOAuthConfig): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scopes.join(" "),
    state: config.state,
    access_type: config.accessType ?? "offline",
    prompt: config.prompt ?? "consent",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

/**
 * Exchange Google OAuth authorization code for tokens.
 * 
 * @param code - Authorization code from OAuth callback
 * @param redirectUri - The redirect URI used in the authorization request
 * @returns Token response
 */
export async function exchangeGoogleCode(
  code: string,
  redirectUri: string
): Promise<GoogleTokenResponse> {
  const params = new URLSearchParams({
    code,
    client_id: env.GOOGLE_OAUTH_CLIENT_ID,
    client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google token exchange failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as GoogleTokenResponse;
}

/**
 * Refresh a Google OAuth access token.
 * 
 * @param refreshToken - The refresh token
 * @returns New token response
 */
export async function refreshGoogleToken(
  refreshToken: string
): Promise<GoogleTokenResponse> {
  const params = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: env.GOOGLE_OAUTH_CLIENT_ID,
    client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    grant_type: "refresh_token",
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google token refresh failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as GoogleTokenResponse;
}

/**
 * Revoke a Google OAuth token.
 * 
 * @param token - The access token or refresh token to revoke
 */
export async function revokeGoogleToken(token: string): Promise<void> {
  const params = new URLSearchParams({ token });

  const response = await fetch("https://oauth2.googleapis.com/revoke", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google token revocation failed: ${error}`);
  }
}

interface SalesforceTokenResponse {
  id: string;
  access_token: string;
  refresh_token?: string;
  scope: string;
  token_type: string;
  instance_url: string;
  signature?: string;
}

/**
 * Exchange Salesforce OAuth authorization code for tokens.
 * 
 * @param code - Authorization code from OAuth callback
 * @param redirectUri - The redirect URI used in the authorization request
 * @param codeVerifier - PKCE code verifier
 * @returns Token response
 */
export async function exchangeSalesforceCode(
  code: string,
  redirectUri: string,
  codeVerifier: string
): Promise<SalesforceTokenResponse> {
  logger.info("Exchanging Salesforce code", { code, redirectUri, codeVerifier });
  const params = new URLSearchParams({
    code,
    client_id: env.SALESFORCE_OAUTH_CLIENT_ID,
    client_secret: env.SALESFORCE_OAUTH_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
    code_verifier: codeVerifier,
  });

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
  logger.info("Salesforce token exchange successful", { data });
  return data as SalesforceTokenResponse;
}

/**
 * Refresh a Salesforce OAuth access token.
 * 
 * @param refreshToken - The refresh token
 * @returns New token response
 */
export async function refreshSalesforceToken(
  refreshToken: string
): Promise<SalesforceTokenResponse> {
  const params = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: env.SALESFORCE_OAUTH_CLIENT_ID,
    client_secret: env.SALESFORCE_OAUTH_CLIENT_SECRET,
    grant_type: "refresh_token",
  });

  const response = await fetch("https://login.salesforce.com/services/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Salesforce token refresh failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as SalesforceTokenResponse;
}

/**
 * Generate PKCE code challenge and verifier.
 */
export function generatePKCE(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  
  return { codeVerifier, codeChallenge };
}

/**
 * Generate Salesforce OAuth authorization URL with PKCE support.
 * 
 * @param config - OAuth configuration
 * @returns Authorization URL and code verifier for token exchange
 */
export function generateSalesforceOAuthUrl(config: {
  clientId: string;
  redirectUri: string;
  state: string;
  scopes?: string[];
  codeChallenge?: string;
}): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes?.join(" ") ?? "api refresh_token id",
    state: config.state,
    code_challenge_method: "S256",
    code_challenge: config.codeChallenge!,
  });

  return `https://login.salesforce.com/services/oauth2/authorize?${params.toString()}`;
}

interface SlackTokenResponse {
  ok: boolean;
  access_token: string; // Bot token
  token_type: string;
  scope: string; // Bot scopes
  bot_user_id: string;
  app_id: string;
  team: {
    id: string;
    name: string;
  };
  authed_user?: {
    id: string;
    scope?: string; // User scopes
    access_token?: string; // User token (when user scopes are requested)
    token_type?: string;
  };
}

/**
 * Generate Slack OAuth authorization URL.
 * 
 * @param config - OAuth configuration
 * @returns Authorization URL
 */
export function generateSlackOAuthUrl(config: {
  clientId: string;
  redirectUri: string;
  state: string;
  scopes?: string[]; // Bot scopes
  userScopes?: string[]; // User scopes
}): string {
  const defaultBotScopes = "chat:write,chat:write.public,users:read,users:read.email,groups:write,im:write,mpim:write,team:read";
  const defaultUserScopes = "channels:write";
  
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes?.join(",") ?? defaultBotScopes,
    state: config.state,
  });

  // Add user_scope if provided
  const userScope = config.userScopes?.join(",") ?? defaultUserScopes;
  if (userScope) {
    params.set("user_scope", userScope);
  }

  return `https://slack.com/oauth/v2/authorize?${params.toString()}`;
}

/**
 * Exchange Slack OAuth authorization code for tokens.
 * 
 * @param code - Authorization code from OAuth callback
 * @param redirectUri - The redirect URI used in the authorization request
 * @returns Token response
 */
export async function exchangeSlackCode(
  code: string,
  redirectUri: string
): Promise<SlackTokenResponse> {
  logger.info("Exchanging Slack code", { code, redirectUri });
  
  const params = new URLSearchParams({
    code,
    client_id: env.SLACK_OAUTH_CLIENT_ID,
    client_secret: env.SLACK_OAUTH_CLIENT_SECRET,
    redirect_uri: redirectUri,
  });

  const response = await fetch("https://slack.com/api/oauth.v2.access", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Slack token exchange failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  logger.info("Slack token exchange successful", { data });
  
  const tokenResponse = data as SlackTokenResponse;
  
  if (!tokenResponse.ok) {
    throw new Error(`Slack API error: ${JSON.stringify(data)}`);
  }
  
  return tokenResponse;
}

interface ZoomTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

/**
 * Generate Zoom OAuth authorization URL.
 * 
 * @param config - OAuth configuration
 * @returns Authorization URL
 */
export function generateZoomOAuthUrl(config: {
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

  return `https://zoom.us/oauth/authorize?${params.toString()}`;
}

/**
 * Exchange Zoom OAuth authorization code for tokens.
 * 
 * @param code - Authorization code from OAuth callback
 * @param redirectUri - The redirect URI used in the authorization request
 * @returns Token response
 */
export async function exchangeZoomCode(
  code: string,
  redirectUri: string
): Promise<ZoomTokenResponse> {
  logger.info("Exchanging Zoom code", { code, redirectUri });
  
  const credentials = Buffer.from(
    `${env.ZOOM_OAUTH_CLIENT_ID}:${env.ZOOM_OAUTH_CLIENT_SECRET}`
  ).toString("base64");

  const params = new URLSearchParams({
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });

  const response = await fetch("https://zoom.us/oauth/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Zoom token exchange failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  logger.info("Zoom token exchange successful", { data });
  return data as ZoomTokenResponse;
}

/**
 * Refresh a Zoom OAuth access token.
 * 
 * @param refreshToken - The refresh token
 * @returns New token response
 */
export async function refreshZoomToken(
  refreshToken: string
): Promise<ZoomTokenResponse> {
  const credentials = Buffer.from(
    `${env.ZOOM_OAUTH_CLIENT_ID}:${env.ZOOM_OAUTH_CLIENT_SECRET}`
  ).toString("base64");

  const params = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  const response = await fetch("https://zoom.us/oauth/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Zoom token refresh failed: ${errorText}`);
  }

  const data: unknown = await response.json();
  return data as ZoomTokenResponse;
}

interface SalesloftTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

/**
 * Exchange Salesloft OAuth authorization code for tokens.
 * 
 * @param code - Authorization code from OAuth callback
 * @param redirectUri - The redirect URI used in the authorization request
 * @returns Token response
 */
export async function exchangeSalesloftCode(
  code: string,
  redirectUri: string
): Promise<SalesloftTokenResponse> {
  logger.info("Exchanging Salesloft code", { code, redirectUri });
  
  const { SALESLOFT_OAUTH_CLIENT_ID, SALESLOFT_OAUTH_CLIENT_SECRET } = env;
  
  const params = new URLSearchParams({
    code,
    client_id: SALESLOFT_OAUTH_CLIENT_ID,
    client_secret: SALESLOFT_OAUTH_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch("https://accounts.salesloft.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Salesloft token exchange failed: ${errorText}`);
  }

  const data = await response.json() as SalesloftTokenResponse;
  logger.info("Salesloft token exchange successful", { data });
  return data;
}

/**
 * Refresh a Salesloft OAuth access token.
 * 
 * @param refreshToken - The refresh token
 * @returns New token response
 */
export async function refreshSalesloftToken(
  refreshToken: string
): Promise<SalesloftTokenResponse> {
  const { SALESLOFT_OAUTH_CLIENT_ID, SALESLOFT_OAUTH_CLIENT_SECRET } = env;
  
  const params = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: SALESLOFT_OAUTH_CLIENT_ID,
    client_secret: SALESLOFT_OAUTH_CLIENT_SECRET,
    grant_type: "refresh_token",
  });

  const response = await fetch("https://accounts.salesloft.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Salesloft token refresh failed: ${errorText}`);
  }

  const data = await response.json() as SalesloftTokenResponse;
  return data;
}

/**
 * Get the appropriate redirect URI for the current environment.
 * 
 * @param provider - The OAuth provider
 * @returns The redirect URI
 */
export function getOAuthRedirectUri(provider: string): string {
  const baseUrl = env.BETTER_AUTH_URL;
  return `${baseUrl}/api/oauth/${provider}/callback`;
}

