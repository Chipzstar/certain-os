/**
 * OAuth provider registry.
 * Central registry for all OAuth provider handlers.
 */

import { handleGmailCallback, handleCalendarCallback } from "./google";
import { handleSalesforceCallback } from "./salesforce";
import type { OAuthCallbackParams, OAuthCallbackResult } from "./google";

export type { OAuthCallbackParams, OAuthCallbackResult };

/**
 * OAuth provider handler function type.
 */
export type OAuthProviderHandler = (
  params: OAuthCallbackParams
) => Promise<OAuthCallbackResult>;

/**
 * Registry of OAuth provider handlers.
 */
export const oauthProviders: Record<string, OAuthProviderHandler> = {
  gmail: handleGmailCallback,
  calendar: handleCalendarCallback,
  salesforce: handleSalesforceCallback,
  // Add more providers here as they're implemented:
  // slack: handleSlackCallback,
  // hubspot: handleHubspotCallback,
};

/**
 * Check if a provider is supported.
 */
export function isProviderSupported(provider: string): boolean {
  return provider in oauthProviders;
}

/**
 * Get the handler for a specific provider.
 */
export function getProviderHandler(provider: string): OAuthProviderHandler | null {
  return oauthProviders[provider] ?? null;
}

/**
 * Get list of all supported providers.
 */
export function getSupportedProviders(): string[] {
  return Object.keys(oauthProviders);
}

