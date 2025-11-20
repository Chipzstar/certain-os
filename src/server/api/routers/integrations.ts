import { and, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import type { IntegrationData } from "~/app/_components/integrations/types";
import { logger } from "~/lib/logger";
import {
  createWebhookSubscription,
  updateWebhookSubscription,
  deleteWebhookSubscription,
  generateCallbackToken,
} from "~/lib/salesloft-webhook-client";
import { hasSalesforceAccess } from "~/lib/oauth/providers/salesforce";
import { hasSlackAccess, hasSlackUserIdLinked } from "~/lib/oauth/providers/slack";
import { hasSalesloftAccess, hasSalesloftUserIdLinked } from "~/lib/oauth/providers/salesloft";
import { getRecallAIClient } from "~/lib/recall-ai-client";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { decryptToken } from "~/server/crypto";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { validateProviderToken } from "~/server/services/integration-validation";
import { refreshCredential } from "~/server/services/token-refresh";
import { IntegrationIdSchema } from "~/server/validators/integrations";
import { TRPCError } from "@trpc/server";
import { env } from "~/env";

/**
 * Extended validation result that includes refresh information
 */
interface ExtendedValidationResult {
  isValid: boolean;
  error?: string;
  refreshed: boolean;
}

/**
 * Helper function to handle token refresh and re-validation flow
 * @param integration The integration record to refresh and validate
 * @param userId The user ID for logging purposes
 * @returns Validation result with isValid, error, and refreshed flags
 */
async function refreshAndRevalidateToken(
  integration: typeof integrationCredential.$inferSelect,
  userId: string
): Promise<ExtendedValidationResult> {
  logger.warn("Integration validation failed, attempting token refresh", {
    provider: integration.provider,
    userId,
  });

  // Attempt token refresh
  const refreshSuccess = await refreshCredential(integration);

  if (!refreshSuccess) {
    logger.error("Token refresh failed", {
      provider: integration.provider,
      userId,
    });

    return {
      isValid: false,
      error: "Token refresh failed",
      refreshed: false,
    };
  }

  logger.info("Token refreshed successfully, re-validating", {
    provider: integration.provider,
    userId,
  });

  // Fetch the updated credential to get the new token
  const [updatedCredential] = await db
    .select()
    .from(integrationCredential)
    .where(eq(integrationCredential.id, integration.id))
    .limit(1);

  if (!updatedCredential) {
    logger.error("Failed to fetch updated credential after refresh", {
      provider: integration.provider,
      userId,
    });

    return {
      isValid: false,
      error: "Failed to fetch updated credential",
      refreshed: true, // We still consider it refreshed because the token was refreshed
    };
  }

  const accessToken = decryptToken(updatedCredential.encryptedAccessToken);

  // Re-validate with the refreshed token
  const result = await validateProviderToken(
    integration.provider,
    accessToken,
    integration.metadata
  );

  if (!result.isValid) {
    logger.error("Re-validation failed after token refresh", {
      provider: integration.provider,
      userId,
      error: result.error,
    });
  }

  return {
    isValid: result.isValid,
    error: result.error,
    refreshed: true,
  };
}

export const integrationsRouter = createTRPCRouter({
  // Get all integrations status for the current user
  getIntegrations: protectedProcedure.query(async ({ ctx }) => {
    const { user: { id: userId }, isManager, teamId } = ctx;

    // Get connected integrations for this user (personal)
    const connectedIntegrations = await db
      .select({
        provider: integrationCredential.provider,
        scope: integrationCredential.scope,
        status: integrationCredential.status,
        lastSyncedAt: integrationCredential.lastSyncedAt,
        tokenExpiresAt: integrationCredential.tokenExpiresAt,
      })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.scope, "user")
        )
      );

    // Get company-level integrations for the team
    const companyIntegrations = teamId ? await db
      .select({
        provider: integrationCredential.provider,
        scope: integrationCredential.scope,
        status: integrationCredential.status,
        lastSyncedAt: integrationCredential.lastSyncedAt,
        tokenExpiresAt: integrationCredential.tokenExpiresAt,
        userId: integrationCredential.userId, // Who set it up
      })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.teamId, teamId),
          eq(integrationCredential.scope, "company")
        )
      ) : [];

    // Check for company-level Salesforce access
    const hasSalesforce = await hasSalesforceAccess(teamId);
    const hasSlack = await hasSlackAccess(teamId);
    const hasSalesloft = await hasSalesloftAccess(teamId);

    // Check if user has linked their Slack and Salesloft user IDs
    const hasSlackUserId = await hasSlackUserIdLinked(userId);
    const hasSalesloftUserId = await hasSalesloftUserIdLinked(userId);

    // Combine personal and company integrations
    const allIntegrations = new Map<string, IntegrationData[number]>();

    // Add personal integrations
    connectedIntegrations.forEach(integration => {
      allIntegrations.set(integration.provider, {
        ...integration,
        type: "personal",
        connected: true,
      });
    });

    // Add company integrations
    companyIntegrations.forEach(integration => {
      allIntegrations.set(integration.provider, {
        ...integration,
        type: "company",
        connected: true,
      });
    });

    // Add Salesforce if available through company access
    if (hasSalesforce && !allIntegrations.has("salesforce")) {
      allIntegrations.set("salesforce", {
        provider: "salesforce",
        scope: "company",
        status: "active",
        type: "company",
        tokenExpiresAt: null,
        lastSyncedAt: null,
        connected: true,
      });
    }

    // Add Slack if available through company access
    if (hasSlack && !allIntegrations.has("slack")) {
      allIntegrations.set("slack", {
        provider: "slack",
        scope: "company",
        status: "active",
        type: "company",
        connected: true,
        tokenExpiresAt: null,
        lastSyncedAt: null,
      });
    }

    // Add Salesloft if available through company access
    if (hasSalesloft && !allIntegrations.has("salesloft")) {
      allIntegrations.set("salesloft", {
        provider: "salesloft",
        scope: "company",
        status: "active",
        type: "company",
        connected: true,
        tokenExpiresAt: null,
        lastSyncedAt: null,
      });
    }

    const integrations = Array.from(allIntegrations.values())

    return {
      integrations,
      isManager,
      hasSalesforceAccess: hasSalesforce,
      hasSlackAccess: hasSlack,
      hasSalesloftAccess: hasSalesloft,
      hasSlackUserId,
      hasSalesloftUserId,
    };
  }),

  // Get status of a specific integration
  getIntegrationStatus: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema
    }))
    .query(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId } = ctx;

      // Check personal integration first
      const [personalCredential] = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.userId, userId),
            eq(integrationCredential.provider, input.provider),
            eq(integrationCredential.scope, "user"),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      if (personalCredential) {
        return {
          connected: true,
          type: "personal",
          credential: personalCredential,
        };
      }

      // Check company-level integration
      if (input.provider === "salesforce") {
        const hasSalesforce = await hasSalesforceAccess(teamId);
        if (hasSalesforce) {
          return {
            connected: true,
            type: "company",
            credential: null, // Company-level, no specific credential
          };
        }
      }

      if (teamId) {
        const companyCredential = await db
          .select()
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.teamId, teamId),
              eq(integrationCredential.provider, input.provider),
              eq(integrationCredential.scope, "company"),
              eq(integrationCredential.status, "active")
            )
          )
          .limit(1);

        if (companyCredential.length > 0) {
          return {
            connected: true,
            type: "company",
            credential: companyCredential[0],
          };
        }
      }

      return {
        connected: false,
        type: null,
        credential: null,
      };
    }),

  // Toggle integration active/inactive status
  toggleIntegrationStatus: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema,
      active: z.boolean()
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId, isManager } = ctx;

      // First check if this is a personal or company integration
      const [personalIntegration] = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.userId, userId),
            eq(integrationCredential.provider, input.provider),
            eq(integrationCredential.scope, "user")
          )
        )
        .limit(1);

      if (personalIntegration) {
        // Toggle personal integration
        const result = await db
          .update(integrationCredential)
          .set({
            status: input.active ? "active" : "inactive",
            updatedAt: new Date()
          })
          .where(eq(integrationCredential.id, personalIntegration.id))
          .returning({ id: integrationCredential.id });

        return { success: true, id: result[0]!.id, type: "personal" };
      }

      // Check for company integration
      if (teamId) {
        const [companyIntegration] = await db
          .select()
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.teamId, teamId),
              eq(integrationCredential.provider, input.provider),
              eq(integrationCredential.scope, "company")
            )
          )
          .limit(1);

        if (companyIntegration) {
          // Only managers can toggle company integrations
          if (!isManager) {
            throw new Error("Only team managers can toggle company-wide integrations");
          }

          const result = await db
            .update(integrationCredential)
            .set({
              status: input.active ? "active" : "inactive",
              updatedAt: new Date()
            })
            .where(eq(integrationCredential.id, companyIntegration.id))
            .returning({ id: integrationCredential.id });

          return { success: true, id: result[0]!.id, type: "company" };
        }
      }

      throw new Error("Integration not found");
    }),

  // Disconnect an integration (permanently remove)
  disconnectIntegration: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId, isManager } = ctx;

      // First check if this is a personal integration
      const [personalIntegration] = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.userId, userId),
            eq(integrationCredential.provider, input.provider),
            eq(integrationCredential.scope, "user"),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      if (personalIntegration) {
        // Disconnect personal integration
        const result = await db
          .update(integrationCredential)
          .set({
            status: "revoked",
            updatedAt: new Date()
          })
          .where(eq(integrationCredential.id, personalIntegration.id))
          .returning({ id: integrationCredential.id });

        return { success: true, disconnectedId: result[0]!.id, type: "personal" };
      }

      // Check for company integration
      if (teamId) {
        const [companyIntegration] = await db
          .select()
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.teamId, teamId),
              eq(integrationCredential.provider, input.provider),
              eq(integrationCredential.scope, "company")
            )
          )
          .limit(1);

        if (companyIntegration) {
          // Only managers can disconnect company integrations
          if (!isManager) {
            throw new Error("Only team managers can disconnect company-wide integrations");
          }

          const result = await db
            .update(integrationCredential)
            .set({
              status: "revoked",
              updatedAt: new Date()
            })
            .where(eq(integrationCredential.id, companyIntegration.id))
            .returning({ id: integrationCredential.id });

          return { success: true, disconnectedId: result[0]!.id, type: "company" };
        }
      }

      throw new Error("Integration not found or not disconnectable");
    }),

  // Check if user can connect a specific integration
  canConnectIntegration: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema
    }))
    .query(async ({ ctx, input }) => {
      const { user: { id: userId }, isManager, teamId } = ctx;

      // Check current connection status
      const status = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.userId, userId),
            eq(integrationCredential.provider, input.provider),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      const isConnected = status.length > 0;

      if (isConnected) {
        return {
          canConnect: false,
          reason: "already_connected",
          message: "This integration is already connected",
        };
      }

      // Special handling for company-wide integrations
      if (input.provider === "salesforce" || input.provider === "slack") {
        if (!isManager) {
          return {
            canConnect: false,
            reason: "manager_required",
            message: "Only team managers can connect company-wide integrations",
          };
        }

        // Check if company-level integration already exists
        if (teamId) {
          const existingCompany = await db
            .select()
            .from(integrationCredential)
            .where(
              and(
                eq(integrationCredential.teamId, teamId),
                eq(integrationCredential.provider, input.provider),
                eq(integrationCredential.scope, "company"),
                eq(integrationCredential.status, "active")
              )
            )
            .limit(1);

          if (existingCompany.length > 0) {
            return {
              canConnect: false,
              reason: "already_connected",
              message: "This integration is already connected for your company",
            };
          }
        }
      }

      return {
        canConnect: true,
        reason: null,
        message: null,
      };
    }),

  // Get integration statistics
  getIntegrationStats: protectedProcedure.query(async ({ ctx }) => {
    const { user: { id: userId }, teamId } = ctx;

    // Count personal integrations
    const personalCount = await db
      .select({ count: integrationCredential.id })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.scope, "user"),
          eq(integrationCredential.status, "active")
        )
      );

    // Count company integrations
    let companyCount = 0;
    if (teamId) {
      const companyIntegrations = await db
        .select({ count: integrationCredential.id })
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.teamId, teamId),
            eq(integrationCredential.scope, "company"),
            eq(integrationCredential.status, "active")
          )
        );
      companyCount = companyIntegrations.length;
    }

    // Check Salesforce access
    const hasSalesforce = await hasSalesforceAccess(teamId);
    if (hasSalesforce && teamId) {
      companyCount += 1; // Salesforce is available but may not be in company integrations table
    }

    return {
      personalIntegrations: personalCount.length,
      companyIntegrations: companyCount,
      totalIntegrations: personalCount.length + companyCount,
    };
  }),

  // Validate all connected integrations
  validateIntegrations: protectedProcedure
    .mutation(async ({ ctx }) => {
      const { user: { id: userId }, teamId } = ctx;

      logger.info("Validating integrations", { userId, teamId });

      // Get all active integrations for this user (personal and company)
      const userIntegrations = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            or(
              and(
                eq(integrationCredential.userId, userId),
                eq(integrationCredential.scope, "user")
              ),
              teamId ? and(
                eq(integrationCredential.teamId, teamId),
                eq(integrationCredential.scope, "company")
              ) : undefined
            ),
            inArray(integrationCredential.status, ["active", "error"])
          )
        );

      const validationResults: Record<string, { isValid: boolean; error?: string; refreshed?: boolean }> = {};
      const failedIntegrations: string[] = [];
      const refreshedIntegrations: string[] = [];

      // Validate each integration
      for (const integration of userIntegrations) {
        try {
          // Decrypt the access token
          const accessToken = decryptToken(integration.encryptedAccessToken);

          // Validate the token with provider-specific API call
          const result = await validateProviderToken(
            integration.provider,
            accessToken,
            integration.metadata
          );

          // If validation failed, attempt to refresh the token
          if (!result.isValid) {
            const refreshResult = await refreshAndRevalidateToken(integration, userId);

            if (refreshResult.refreshed) {
              refreshedIntegrations.push(integration.provider);
            }

            if (refreshResult.isValid) {
              validationResults[integration.provider] = {
                isValid: true,
                refreshed: true,
              };
              continue; // Success! Move to next integration
            }

            // If we reach here, either refresh failed or re-validation failed
            failedIntegrations.push(integration.provider);
            validationResults[integration.provider] = {
              isValid: false,
              error: refreshResult.error,
              refreshed: refreshResult.refreshed,
            };

            // Update status to error (if not already updated by refreshCredential)
            await db
              .update(integrationCredential)
              .set({
                status: "error",
                updatedAt: new Date(),
              })
              .where(eq(integrationCredential.id, integration.id));
          } else {
            // Validation succeeded
            validationResults[integration.provider] = {
              isValid: true,
            };
          }
        } catch (error) {
          logger.error("Error validating integration", {
            provider: integration.provider,
            error,
          });

          validationResults[integration.provider] = {
            isValid: false,
            error: error instanceof Error ? error.message : "Validation error",
          };
          failedIntegrations.push(integration.provider);

          // Update status to error
          await db
            .update(integrationCredential)
            .set({
              status: "error",
              updatedAt: new Date(),
            })
            .where(eq(integrationCredential.id, integration.id));
        }
      }

      logger.info("Integration validation complete", {
        userId,
        totalValidated: userIntegrations.length,
        failed: failedIntegrations.length,
        failedProviders: failedIntegrations,
        refreshed: refreshedIntegrations.length,
        refreshedProviders: refreshedIntegrations,
      });

      return {
        validated: userIntegrations.length,
        validationResults,
        failedIntegrations,
        refreshedIntegrations,
      };
    }),

  // Validate a single integration
  validateIntegration: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema,
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId } = ctx;

      // Find the integration credential
      const credentials = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            or(
              and(
                eq(integrationCredential.userId, userId),
                eq(integrationCredential.scope, "user")
              ),
              teamId ? and(
                eq(integrationCredential.teamId, teamId),
                eq(integrationCredential.scope, "company")
              ) : undefined
            ),
            eq(integrationCredential.provider, input.provider),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      if (credentials.length === 0) {
        return {
          isValid: false,
          error: "Integration not found or not active",
        };
      }

      const integration = credentials[0]!;

      try {
        // Decrypt the access token
        const accessToken = decryptToken(integration.encryptedAccessToken);

        // Validate the token
        const result = await validateProviderToken(
          integration.provider,
          accessToken,
          integration.metadata
        );

        // If validation failed, attempt to refresh the token
        if (!result.isValid) {
          const refreshResult = await refreshAndRevalidateToken(integration, userId);

          // If refresh and re-validation failed, update status to error
          if (!refreshResult.isValid) {
            await db
              .update(integrationCredential)
              .set({
                status: "error",
                updatedAt: new Date(),
              })
              .where(eq(integrationCredential.id, integration.id));
          }

          return {
            isValid: refreshResult.isValid,
            error: refreshResult.error,
            refreshed: refreshResult.refreshed,
          };
        }

        return {
          isValid: true,
        };
      } catch (error) {
        logger.error("Error validating integration", {
          provider: input.provider,
          error,
        });

        // Update status to error
        await db
          .update(integrationCredential)
          .set({
            status: "error",
            updatedAt: new Date(),
          })
          .where(eq(integrationCredential.id, integration.id));

        return {
          isValid: false,
          error: error instanceof Error ? error.message : "Validation error",
        };
      }
    }),

  // ============================================================================
  // Calendar Recording Management (Recall.ai Calendar V2)
  // ============================================================================

  /**
   * Connect calendar for automatic meeting recording via Recall.ai
   */
  connectCalendarForRecording: protectedProcedure
    .input(z.object({
      provider: z.enum(["google", "microsoft"]).default("google"),
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId, email: userEmail } } = ctx;

      logger.info("Connecting calendar for recording", { userId, provider: input.provider });

      try {
        // Check if user has Google Calendar connected
        const [calendarCredential] = await db
          .select()
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.userId, userId),
              eq(integrationCredential.provider, "calendar"),
              eq(integrationCredential.status, "active")
            )
          )
          .limit(1);

        if (!calendarCredential) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Please connect Google Calendar first before enabling recording",
          });
        }

        // Check if already connected for recording
        if (calendarCredential.recallCalendarId) {
          return {
            success: true,
            alreadyConnected: true,
            calendarId: calendarCredential.recallCalendarId,
            message: "Calendar is already connected for recording",
          };
        }

        if (!calendarCredential.encryptedRefreshToken) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Calendar connection is missing refresh token. Please reconnect your calendar.",
          });
        }
        // Decrypt OAuth access token
        const refreshToken = decryptToken(calendarCredential.encryptedRefreshToken);

        // Call Recall.ai directly to create calendar
        const recallClient = getRecallAIClient();
        const calendarData = await recallClient.createCalendar(
          refreshToken,
          input.provider,
          userEmail ?? undefined
        );

        // Update database with Recall calendar ID
        try {
          await db
            .update(integrationCredential)
            .set({
              recallCalendarId: calendarData.id,
              updatedAt: new Date(),
            })
            .where(eq(integrationCredential.id, calendarCredential.id));

          logger.info("Calendar connected for recording successfully", {
            userId,
            calendarId: calendarData.id,
          });

          return {
            success: true,
            alreadyConnected: false,
            calendarId: calendarData.id,
            message: "Calendar connected successfully to Recall.ai for automatic meeting recording",
          };
        } catch (dbError) {
          // Database update failed - clean up the orphaned Recall.ai calendar
          logger.error("Failed to update database with Recall calendar ID", {
            userId,
            calendarId: calendarData.id,
            integrationId: calendarCredential.id,
            error: dbError instanceof Error ? dbError.message : String(dbError),
          });

          // Attempt to clean up the created calendar from Recall.ai
          try {
            await recallClient.deleteCalendar(calendarData.id);
            logger.info("Successfully cleaned up orphaned Recall.ai calendar", {
              userId,
              calendarId: calendarData.id,
            });
          } catch (cleanupError) {
            logger.error("Failed to clean up orphaned Recall.ai calendar", {
              userId,
              calendarId: calendarData.id,
              error: cleanupError instanceof Error ? cleanupError.message : String(cleanupError),
            });
          }

          // Surface the error to the caller
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to save calendar recording configuration. Please try again.",
          });
        }
      } catch (error) {
        logger.error("Failed to connect calendar for recording", {
          userId,
          error: error instanceof Error ? error.message : String(error),
        });

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to connect calendar for recording: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }),

  /**
   * Disconnect calendar from automatic recording
   */
  disconnectCalendarRecording: protectedProcedure
    .mutation(async ({ ctx }) => {
      const { user: { id: userId } } = ctx;

      logger.info("Disconnecting calendar recording", { userId });

      try {
        // Check if calendar is connected for recording
        const [calendarCredential] = await db
          .select()
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.userId, userId),
              eq(integrationCredential.provider, "calendar"),
              eq(integrationCredential.status, "active")
            )
          )
          .limit(1);

        if (!calendarCredential?.recallCalendarId) {
          return {
            success: true,
            message: "Calendar recording is not connected",
          };
        }

        // Call Recall.ai directly to delete calendar
        const recallClient = getRecallAIClient();
        await recallClient.deleteCalendar(calendarCredential.recallCalendarId);

        // Clear recallCalendarId from database
        await db
          .update(integrationCredential)
          .set({
            recallCalendarId: null,
            updatedAt: new Date(),
          })
          .where(eq(integrationCredential.id, calendarCredential.id));

        logger.info("Calendar recording disconnected successfully", { userId });

        return {
          success: true,
          message: "Calendar disconnected from Recall.ai. Automatic recording has been disabled.",
        };
      } catch (error) {
        logger.error("Failed to disconnect calendar recording", {
          userId,
          error: error instanceof Error ? error.message : String(error),
        });

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to disconnect calendar recording: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }),

  /**
   * Get calendar recording connection status
   */
  getCalendarRecordingStatus: protectedProcedure
    .query(async ({ ctx }) => {
      const { user: { id: userId, email: userEmail } } = ctx;

      try {
        // Query database for calendar credential
        const [calendarCredential] = await db
          .select({
            recallCalendarId: integrationCredential.recallCalendarId,
            provider: integrationCredential.provider,
          })
          .from(integrationCredential)
          .where(
            and(
              eq(integrationCredential.userId, userId),
              eq(integrationCredential.provider, "calendar"),
              eq(integrationCredential.status, "active")
            )
          )
          .limit(1);

        const isConnected = Boolean(calendarCredential?.recallCalendarId);

        return {
          isConnected,
          calendarId: calendarCredential?.recallCalendarId ?? null,
          calendarEmail: isConnected ? (userEmail ?? null) : null,
          provider: isConnected ? (calendarCredential?.provider ?? "google") : null,
        };
      } catch (error) {
        logger.error("Failed to get calendar recording status", {
          userId,
          error: error instanceof Error ? error.message : String(error),
        });

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to get calendar recording status: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }),

  // ============================================================================
  // Salesloft Webhook Subscription Management
  // ============================================================================

  /**
   * Get Salesloft webhook subscription status
   */
  getSalesloftWebhookStatus: protectedProcedure.query(async ({ ctx }) => {
    const { teamId, isManager } = ctx;

    if (!teamId) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "User must be part of a team",
      });
    }

    if (!isManager) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only team managers can view webhook status",
      });
    }

    // Get company-level Salesloft integration
    const [integration] = await db
      .select()
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.teamId, teamId),
          eq(integrationCredential.provider, "salesloft"),
          eq(integrationCredential.scope, "company"),
          eq(integrationCredential.status, "active")
        )
      )
      .limit(1);

    if (!integration) {
      return {
        hasWebhooks: false,
        subscriptions: {},
      };
    }

    try {
      const metadata = integration.metadata
        ? (JSON.parse(integration.metadata) as {
            webhook_subscriptions?: Record<
              string,
              { id: number; callback_token: string }
            >;
          })
        : {};

      const subscriptions = metadata.webhook_subscriptions ?? {};

      return {
        hasWebhooks: Object.keys(subscriptions).length > 0,
        subscriptions,
      };
    } catch (error) {
      logger.error("Failed to parse webhook metadata", { error, teamId });
      return {
        hasWebhooks: false,
        subscriptions: {},
      };
    }
  }),

  /**
   * Update Salesloft webhook subscription
   */
  updateSalesloftWebhookSubscription: protectedProcedure
    .mutation(async ({ ctx }) => {
      const { user: { id: userId }, teamId, isManager } = ctx;

      if (!teamId) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "User must be part of a team",
        });
      }

      if (!isManager) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only team managers can update webhook subscriptions",
        });
      }

      // Get company-level Salesloft integration
      const [integration] = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.teamId, teamId),
            eq(integrationCredential.provider, "salesloft"),
            eq(integrationCredential.scope, "company"),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      if (!integration) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Salesloft integration not found",
        });
      }

      // Decrypt access token
      const accessToken = decryptToken(integration.encryptedAccessToken);

      // Generate new callback token
      const newCallbackToken = generateCallbackToken();
      const callbackUrl = `${env.DEV_WEBHOOK_BASE_URL ?? env.BETTER_AUTH_URL}/api/webhooks/salesloft`;

      // Parse existing metadata
      const metadata = integration.metadata
        ? (JSON.parse(integration.metadata) as {
            setup_by?: string;
            setup_at?: string;
            webhook_subscriptions?: Record<
              string,
              { id: number; callback_token: string }
            >;
          })
        : {};

      const existingSubscriptions = metadata.webhook_subscriptions ?? {};
      const eventTypes = [
        "call_data_record_created",
        "call_data_record_updated",
        "conversation_transcript_created",
      ] as const;

      const updatedSubscriptions: Record<
        string,
        { id: number; callback_token: string }
      > = {};

      // Update or create webhook subscriptions
      for (const eventType of eventTypes) {
        try {
          const existing = existingSubscriptions[eventType];
          if (existing) {
            // Update existing subscription
            const updated = await updateWebhookSubscription(
              accessToken,
              existing.id,
              {
                callback_url: callbackUrl,
                callback_token: newCallbackToken,
              }
            );
            updatedSubscriptions[eventType] = {
              id: updated.id,
              callback_token: newCallbackToken,
            };
          } else {
            // Create new subscription
            const created = await createWebhookSubscription(accessToken, {
              callback_url: callbackUrl,
              callback_token: newCallbackToken,
              event_type: eventType,
            });
            updatedSubscriptions[eventType] = {
              id: created.id,
              callback_token: newCallbackToken,
            };
          }
        } catch (error) {
          logger.error("Failed to update webhook subscription", {
            eventType,
            error: error instanceof Error ? error.message : String(error),
            teamId,
          });
          // Continue with other subscriptions
        }
      }

      // Update metadata with new subscriptions
      const updatedMetadata = {
        ...metadata,
        webhook_subscriptions: updatedSubscriptions,
      };

      await db
        .update(integrationCredential)
        .set({
          metadata: JSON.stringify(updatedMetadata),
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, integration.id));

      logger.info("Salesloft webhook subscriptions updated", {
        teamId,
        userId,
        subscriptionsUpdated: Object.keys(updatedSubscriptions).length,
      });

      return {
        success: true,
        subscriptions: updatedSubscriptions,
      };
   
  }),

  /**
   * Delete Salesloft webhook subscriptions
   */
  deleteSalesloftWebhookSubscription: protectedProcedure
    .mutation(async ({ ctx }) => {
      const { user: { id: userId }, teamId, isManager } = ctx;

      if (!teamId) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "User must be part of a team",
        });
      }

      if (!isManager) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only team managers can delete webhook subscriptions",
        });
      }

      // Get company-level Salesloft integration
      const [integration] = await db
        .select()
        .from(integrationCredential)
        .where(
          and(
            eq(integrationCredential.teamId, teamId),
            eq(integrationCredential.provider, "salesloft"),
            eq(integrationCredential.scope, "company"),
            eq(integrationCredential.status, "active")
          )
        )
        .limit(1);

      if (!integration) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Salesloft integration not found",
        });
      }

      // Decrypt access token
      const accessToken = decryptToken(integration.encryptedAccessToken);

      // Parse existing metadata
      const metadata = integration.metadata
        ? (JSON.parse(integration.metadata) as {
            setup_by?: string;
            setup_at?: string;
            webhook_subscriptions?: Record<
              string,
              { id: number; callback_token: string }
            >;
          })
        : {};

      const existingSubscriptions = metadata.webhook_subscriptions ?? {};

      // Delete all webhook subscriptions
      const deletedIds: number[] = [];
      for (const subscription of Object.values(existingSubscriptions)) {
        try {
          await deleteWebhookSubscription(accessToken, subscription.id);
          deletedIds.push(subscription.id);
        } catch (error) {
          logger.error("Failed to delete webhook subscription", {
            subscriptionId: subscription.id,
            error: error instanceof Error ? error.message : String(error),
            teamId,
          });
          // Continue with other subscriptions
        }
      }

      // Clear webhook subscriptions from metadata
      const updatedMetadata = {
        ...metadata,
        webhook_subscriptions: {},
      };

      await db
        .update(integrationCredential)
        .set({
          metadata: JSON.stringify(updatedMetadata),
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, integration.id));

      logger.info("Salesloft webhook subscriptions deleted", {
        teamId,
        userId,
        deletedCount: deletedIds.length,
      });

      return {
        success: true,
        deletedCount: deletedIds.length,
      };
    }),
});
