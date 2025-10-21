/**
 * OAuth provider registry.
 * Central registry for all OAuth provider handlers.
 */

import { handleGmailCallback, handleCalendarCallback } from "./google";
import { handleSalesforceCallback } from "./salesforce";
import type { OAuthCallbackParams, OAuthCallbackResult } from "./google";
import { IntegrationIdSchema } from "~/server/validators/integrations";
import { z } from "zod";

export type { OAuthCallbackParams, OAuthCallbackResult };

type IntegrationId = z.infer<typeof IntegrationIdSchema>;

// Extend OAuthCallbackParams to include PKCE support
export interface OAuthCallbackParamsWithPKCE extends OAuthCallbackParams {
  codeVerifier?: string;
}

/**
 * OAuth provider handler function type.
 */
export type OAuthProviderHandler = (
  params: OAuthCallbackParams
) => Promise<OAuthCallbackResult>;

/**
 * Registry of OAuth provider handlers.
 */
export const oauthProviders: Partial<Record<IntegrationId, OAuthProviderHandler>> = {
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
export function isProviderSupported(provider: IntegrationId): boolean {
  return provider in oauthProviders;
}

/**
 * Get the handler for a specific provider.
 */
export function getProviderHandler(provider: 'gmail' | 'calendar' | 'salesforce'): OAuthProviderHandler | null {
  return oauthProviders[provider] ?? null;
}

/**
 * Get list of all supported providers.
 */
export function getSupportedProviders(): string[] {
  return Object.keys(oauthProviders);
}

