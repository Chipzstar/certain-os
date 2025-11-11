/**
 * Integration validation service.
 * Tests access tokens for each provider with minimal API calls.
 */

import { logger } from "~/lib/logger";

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  statusCode?: number;
}

/**
 * Validate Gmail access token with a minimal API call.
 */
export async function validateGmailToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://www.googleapis.com/gmail/v1/users/me/profile",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response.ok) {
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("Gmail token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate Google Calendar access token with a minimal API call.
 */
export async function validateCalendarToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/users/me/settings/timezone",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response.ok) {
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("Calendar token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate Salesforce access token with a minimal API call.
 */
export async function validateSalesforceToken(
  accessToken: string,
  instanceUrl: string
): Promise<ValidationResult> {
  try {
    logger.info("Validating Salesforce token", { instanceUrl });
    const response = await fetch(
      `${instanceUrl}/services/oauth2/userinfo`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response.ok) {
      logger.info("Salesforce token validation successful", { response });
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    logger.info("Unexpected status in Salesforce token validation", { statusCode });
    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("Salesforce token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate Slack bot token with auth.test API call.
 */
export async function validateSlackToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://slack.com/api/auth.test",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const statusCode = response.status;
      return {
        isValid: false,
        error: `HTTP error: ${statusCode}`,
        statusCode,
      };
    }

    const data: unknown = await response.json();
    const result = data as { ok: boolean; error?: string };

    if (result.ok) {
      return { isValid: true };
    }

    // Slack API returns 200 but with ok: false
    return {
      isValid: false,
      error: result.error ?? "Token invalid",
      statusCode: 200,
    };
  } catch (error) {
    logger.error("Slack token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate HubSpot access token with a minimal API call.
 */
export async function validateHubSpotToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://api.hubapi.com/oauth/v1/access-tokens/" + encodeURIComponent(accessToken),
      {
        method: "GET",
      }
    );

    if (response.ok) {
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("HubSpot token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate Zoom access token with a minimal API call.
 */
export async function validateZoomToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://api.zoom.us/v2/users/me/zak",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response.ok) {
      logger.info("Zoom token validation successful");
      logger.debug("Zoom token validation response", { response });
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("Zoom token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate Salesloft access token with a minimal API call.
 */
export async function validateSalesloftToken(accessToken: string): Promise<ValidationResult> {
  try {
    const response = await fetch(
      "https://api.salesloft.com/v2/me",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.ok) {
      logger.info("Salesloft token validation successful");
      logger.debug("Salesloft token validation response", { response });
      return { isValid: true };
    }

    const statusCode = response.status;
    if (statusCode === 401 || statusCode === 403) {
      return {
        isValid: false,
        error: "Token expired or revoked",
        statusCode,
      };
    }

    return {
      isValid: false,
      error: `Unexpected status: ${statusCode}`,
      statusCode,
    };
  } catch (error) {
    logger.error("Salesloft token validation error", { error });
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

/**
 * Validate an integration token based on provider type.
 */
export async function validateProviderToken(
  provider: string,
  accessToken: string,
  metadata?: string | null
): Promise<ValidationResult> {
  switch (provider) {
    case "gmail":
      return validateGmailToken(accessToken);
      
    case "calendar":
      return validateCalendarToken(accessToken);
      
    case "salesforce": {
      // Parse metadata for instance URL
      const meta = metadata ? JSON.parse(metadata) as { instance_url?: string } : {};
      const instanceUrl = meta.instance_url;
      if (!instanceUrl) {
        return {
          isValid: false,
          error: "Missing Salesforce instance URL",
        };
      }
      return validateSalesforceToken(accessToken, instanceUrl);
    }
      
    case "slack":
      return validateSlackToken(accessToken);
      
    case "hubspot":
      return validateHubSpotToken(accessToken);
      
    case "zoom":
      return validateZoomToken(accessToken);
      
    case "salesloft":
      return validateSalesloftToken(accessToken);
      
    default:
      logger.warn("Unsupported provider for validation", { provider });
      return {
        isValid: false,
        error: `Validation not implemented for provider: ${provider}`,
      };
  }
}

