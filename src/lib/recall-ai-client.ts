/**
 * Recall.ai API Client for Calendar V2 Integration
 * 
 * This client handles direct communication with Recall.ai for calendar-based
 * meeting recording. It's used by the integrations tRPC router.
 */

import 'server-only';
import axios, { AxiosError, type AxiosInstance } from "axios";
import { env } from "~/env";
import { logger } from "~/lib/logger";

// Official Recall.ai API base URL (region-specific)
// Reference: https://docs.recall.ai/reference/calendars_create
const RECALL_AI_API_URL = `${env.RECALL_AI_BASE_URL}/api/v2`;

const platformMap: Record<string, string> = {
  google: "google_calendar",
  microsoft: "microsoft_outlook",
};
/**
 * Recall.ai API client for Calendar V2 operations
 */
export class RecallAIClient {
  private client: AxiosInstance;

  constructor(apiKey?: string) {
    const key = apiKey ?? env.RECALL_AI_API_KEY;
    
    if (!key) {
      throw new Error("RECALL_AI_API_KEY is required");
    }

    this.client = axios.create({
      baseURL: RECALL_AI_API_URL,
      headers: {
        "Authorization": `${key}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });
  }

  /**
   * Create a calendar connection in Recall.ai
   * 
   * API Reference: https://docs.recall.ai/reference/calendars_create
   * 
   * @param refreshToken - OAuth refresh token for the calendar provider
   * @param provider - Calendar provider ('google' or 'microsoft')
   * @param userEmail - User email for logging
   * @returns Calendar object with 'id' and 'provider' fields
   */
  async createCalendar(
    refreshToken: string,
    provider: "google" | "microsoft" = "google",
    userEmail?: string
  ): Promise<{ id: string; provider: string }> {
    try {
      logger.info("Creating Recall.ai calendar", { provider, userEmail });

      // POST https://us-west-2.recall.ai/api/v2/calendars/
      const oauthClientId = provider === "microsoft" 
        ? env.MICROSOFT_OAUTH_CLIENT_ID 
        : env.GOOGLE_OAUTH_CLIENT_ID;
      const oauthClientSecret = provider === "microsoft" 
        ? env.MICROSOFT_OAUTH_CLIENT_SECRET 
        : env.GOOGLE_OAUTH_CLIENT_SECRET;
        
      const response = await this.client.post("/calendars/", {
        platform: platformMap[provider],
        oauth_client_id: oauthClientId,
        oauth_client_secret: oauthClientSecret,
        oauth_refresh_token: refreshToken,
        oauth_email: userEmail,
      });

      const calendarData = response.data as { id: string; platform: string };

      logger.info("Calendar created successfully", {
        calendarId: calendarData.id,
        provider: calendarData.platform,
        userEmail,
      });

      logger.debug("Calendar data", calendarData);

      // Return with 'provider' key for consistency with our codebase
      return {
        id: calendarData.id,
        provider: provider,
      };
    } catch (error) {
      console.error((error as AxiosError)?.response?.data);
      logger.error("Failed to create Recall.ai calendar", {
        message: error instanceof AxiosError ? error.message : String(error),
        error: error instanceof AxiosError ? error.response?.data as Record<string, unknown> : null,
        userEmail,
      });
      throw new Error(
        `Failed to create calendar in Recall.ai: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Delete calendar connection from Recall.ai
   * 
   * This automatically unschedules all future bots for the calendar.
   * 
   * API Reference: https://docs.recall.ai/reference/calendars_delete
   * 
   * @param calendarId - Recall.ai calendar ID
   */
  async deleteCalendar(calendarId: string): Promise<void> {
    try {
      logger.info("Deleting Recall.ai calendar", { calendarId });

      // DELETE https://us-west-2.recall.ai/api/v2/calendars/{id}/
      await this.client.delete(`/calendars/${calendarId}/`);

      logger.info("Calendar deleted successfully", { calendarId });
    } catch (error) {
      logger.error("Failed to delete Recall.ai calendar", {
        error: error instanceof Error ? error.message : String(error),
        calendarId,
      });
      throw new Error(
        `Failed to delete calendar from Recall.ai: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Get calendar details from Recall.ai
   * 
   * API Reference: https://docs.recall.ai/reference/calendars_retrieve
   * 
   * @param calendarId - Recall.ai calendar ID
   * @returns Calendar object with status and metadata
   */
  async getCalendar(calendarId: string): Promise<{
    id: string;
    status: string;
  }> {
    try {
      // GET https://us-west-2.recall.ai/api/v2/calendars/{id}/
      const response = await this.client.get(`/calendars/${calendarId}/`);
      const data = response.data as { id: string; platform: string; status: string };
      
      return {
        id: data.id,
        status: data.status,
      };
    } catch (error) {
      logger.error("Failed to get Recall.ai calendar", {
        error: error instanceof Error ? error.message : String(error),
        calendarId,
      });
      throw new Error(
        `Failed to get calendar from Recall.ai: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
}

/**
 * Create a singleton instance of the Recall.ai client
 */
let recallAIClient: RecallAIClient | null = null;

export function getRecallAIClient(): RecallAIClient {
  recallAIClient ??= new RecallAIClient();
  return recallAIClient;
}

