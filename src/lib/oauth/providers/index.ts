/**
 * OAuth provider registry.
 * Central registry for all OAuth provider handlers.
 */

import { handleGmailCallback, handleCalendarCallback } from "./google";
import { handleSalesforceCallback } from "./salesforce";
import { handleSlackCallback } from "./slack";
import { handleZoomCallback } from "./zoom";
import { handleSalesloftCallback } from "./salesloft";
import type { OAuthCallbackParams, OAuthCallbackParamsWithPKCE, OAuthCallbackResult } from "../oauth-utils";
import type { IntegrationIdSchema } from "~/server/validators/integrations";
import type { z } from "zod";

type IntegrationId = z.infer<typeof IntegrationIdSchema>;

/**
 * OAuth provider handler function type with generic support for different parameter types.
 */
export type OAuthProviderHandler<T extends OAuthCallbackParams = OAuthCallbackParams> = (
  params: T
) => Promise<OAuthCallbackResult>;

/**
 * Registry of OAuth provider handlers with their specific parameter types.
 */
export const oauthProviders = {
  gmail: handleGmailCallback as OAuthProviderHandler<OAuthCallbackParams>,
  calendar: handleCalendarCallback as OAuthProviderHandler<OAuthCallbackParams>,
  salesforce: handleSalesforceCallback as OAuthProviderHandler<OAuthCallbackParamsWithPKCE>,
  slack: handleSlackCallback as OAuthProviderHandler<OAuthCallbackParams>,
  zoom: handleZoomCallback as OAuthProviderHandler<OAuthCallbackParams>,
  salesloft: handleSalesloftCallback as OAuthProviderHandler<OAuthCallbackParams>,
  // Add more providers here as they're implemented:
  // hubspot: handleHubspotCallback as OAuthProviderHandler<OAuthCallbackParams>,
} as const;

/**
 * Check if a provider is supported.
 */
export function isProviderSupported(provider: IntegrationId): boolean {
  return provider in oauthProviders;
}

/**
 * Get the handler for a specific provider.
 */
export function getProviderHandler(provider: IntegrationId): OAuthProviderHandler<OAuthCallbackParams | OAuthCallbackParamsWithPKCE> | null {
  return oauthProviders[provider as keyof typeof oauthProviders] ?? null;
}

/**
 * Get list of all supported providers.
 */
export function getSupportedProviders(): string[] {
  return Object.keys(oauthProviders);
}

