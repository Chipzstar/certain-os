/**
 * Salesloft Webhook Subscription API Client
 * Handles creating, updating, deleting, and listing webhook subscriptions
 */

import crypto from "crypto";
import { logger } from "~/lib/logger";

const SALESLOFT_API_BASE = "https://api.salesloft.com/v2";

export interface WebhookSubscription {
  id: number;
  callback_url: string;
  callback_token: string;
  event_type: string;
  created_at: string;
  updated_at: string;
}

export interface CreateWebhookSubscriptionParams {
  callback_url: string;
  callback_token: string;
  event_type: string;
}

export interface UpdateWebhookSubscriptionParams {
  callback_url?: string;
  callback_token?: string;
}

export const webhookEventTypes = [
  "call_data_record_created",
  "call_data_record_updated",
  "conversation_transcript_created",
] as const;

/**
 * Create a webhook subscription in Salesloft
 */
export async function createWebhookSubscription(
  accessToken: string,
  params: CreateWebhookSubscriptionParams
): Promise<WebhookSubscription> {
  try {
    const response = await fetch(`${SALESLOFT_API_BASE}/webhook_subscriptions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Failed to create webhook subscription", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
        params,
      });
      throw new Error(
        `Salesloft webhook subscription creation failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    const data = (await response.json()) as { data: WebhookSubscription };
    logger.info("Webhook subscription created successfully", {
      subscriptionId: data.data.id,
      eventType: params.event_type,
    });
    return data.data;
  } catch (error) {
    logger.error("Error creating webhook subscription", { error, params });
    throw error;
  }
}

/**
 * Update an existing webhook subscription
 */
export async function updateWebhookSubscription(
  accessToken: string,
  subscriptionId: number,
  params: UpdateWebhookSubscriptionParams
): Promise<WebhookSubscription> {
  try {
    const response = await fetch(
      `${SALESLOFT_API_BASE}/webhook_subscriptions/${subscriptionId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(params),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Failed to update webhook subscription", {
        subscriptionId,
        status: response.status,
        statusText: response.statusText,
        error: errorText,
        params,
      });
      throw new Error(
        `Salesloft webhook subscription update failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    const data = (await response.json()) as { data: WebhookSubscription };
    logger.info("Webhook subscription updated successfully", {
      subscriptionId: data.data.id,
    });
    return data.data;
  } catch (error) {
    logger.error("Error updating webhook subscription", {
      error,
      subscriptionId,
      params,
    });
    throw error;
  }
}

/**
 * Delete a webhook subscription
 */
export async function deleteWebhookSubscription(
  accessToken: string,
  subscriptionId: number
): Promise<void> {
  try {
    const response = await fetch(
      `${SALESLOFT_API_BASE}/webhook_subscriptions/${subscriptionId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Failed to delete webhook subscription", {
        subscriptionId,
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      throw new Error(
        `Salesloft webhook subscription deletion failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    logger.info("Webhook subscription deleted successfully", { subscriptionId });
  } catch (error) {
    logger.error("Error deleting webhook subscription", {
      error,
      subscriptionId,
    });
    throw error;
  }
}

/**
 * List all webhook subscriptions for the authenticated account
 */
export async function listWebhookSubscriptions(
  accessToken: string
): Promise<WebhookSubscription[]> {
  try {
    const response = await fetch(
      `${SALESLOFT_API_BASE}/webhook_subscriptions`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Failed to list webhook subscriptions", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      throw new Error(
        `Salesloft webhook subscription list failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    const data = (await response.json()) as {
      data: WebhookSubscription[];
      metadata?: { paging?: unknown };
    };
    logger.info("Webhook subscriptions listed successfully", {
      count: data.data.length,
    });
    return data.data;
  } catch (error) {
    logger.error("Error listing webhook subscriptions", { error });
    throw error;
  }
}

/**
 * Generate a secure callback token (32-byte hex string)
 */
export function generateCallbackToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

