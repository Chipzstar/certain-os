import { and, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import type { IntegrationData } from "~/app/_components/integrations/types";
import { logger } from "~/lib/logger";
import { hasSalesforceAccess } from "~/lib/oauth/providers/salesforce";
import { hasSlackAccess } from "~/lib/oauth/providers/slack";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { decryptToken } from "~/server/crypto";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import { validateProviderToken } from "~/server/services/integration-validation";
import { refreshCredential } from "~/server/services/token-refresh";
import { IntegrationIdSchema } from "~/server/validators/integrations";

export const integrationsRouter = createTRPCRouter({
  // Get all integrations status for the current user
  getIntegrations: protectedProcedure.query(async ({ ctx }) => {
    const {user: {id: userId }, isManager, teamId} = ctx;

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

    const integrations = Array.from(allIntegrations.values())

    return {
      integrations,
      isManager,
      hasSalesforceAccess: hasSalesforce,
    };
  }),

  // Get status of a specific integration
  getIntegrationStatus: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema
    }))
    .query(async ({ ctx, input }) => {
      const {user: {id: userId }, teamId} = ctx;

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
            eq(integrationCredential.scope, "user")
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
      const {user: {id: userId }, isManager, teamId} = ctx;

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
    const {user: {id: userId }, teamId} = ctx;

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
          let accessToken = decryptToken(integration.encryptedAccessToken);

          // Validate the token with provider-specific API call
          let result = await validateProviderToken(
            integration.provider,
            accessToken,
            integration.metadata
          );

          // If validation failed, attempt to refresh the token
          if (!result.isValid) {
            logger.warn("Integration validation failed, attempting token refresh", {
              provider: integration.provider,
              userId,
              error: result.error,
            });

            // Attempt token refresh
            const refreshSuccess = await refreshCredential(integration);

            if (refreshSuccess) {
              logger.info("Token refreshed successfully, re-validating", {
                provider: integration.provider,
                userId,
              });

              refreshedIntegrations.push(integration.provider);

              // Fetch the updated credential to get the new token
              const updatedCredentials = await db
                .select()
                .from(integrationCredential)
                .where(eq(integrationCredential.id, integration.id))
                .limit(1);

              if (updatedCredentials.length > 0) {
                const updatedCredential = updatedCredentials[0]!;
                accessToken = decryptToken(updatedCredential.encryptedAccessToken);

                // Re-validate with the refreshed token
                result = await validateProviderToken(
                  integration.provider,
                  accessToken,
                  integration.metadata
                );

                if (result.isValid) {
                  validationResults[integration.provider] = {
                    isValid: true,
                    refreshed: true,
                  };
                  continue; // Success! Move to next integration
                } else {
                  logger.error("Re-validation failed after token refresh", {
                    provider: integration.provider,
                    userId,
                    error: result.error,
                  });
                }
              }
            } else {
              logger.error("Token refresh failed", {
                provider: integration.provider,
                userId,
              });
            }

            // If we reach here, either refresh failed or re-validation failed
            failedIntegrations.push(integration.provider);
            validationResults[integration.provider] = {
              isValid: false,
              error: result.error,
              refreshed: refreshSuccess,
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
        let accessToken = decryptToken(integration.encryptedAccessToken);

        // Validate the token
        let result = await validateProviderToken(
          integration.provider,
          accessToken,
          integration.metadata
        );

        // If validation failed, attempt to refresh the token
        if (!result.isValid) {
          logger.warn("Integration validation failed, attempting token refresh", {
            provider: input.provider,
            userId,
            error: result.error,
          });

          // Attempt token refresh
          const refreshSuccess = await refreshCredential(integration);

          if (refreshSuccess) {
            logger.info("Token refreshed successfully, re-validating", {
              provider: input.provider,
              userId,
            });

            // Fetch the updated credential to get the new token
            const updatedCredentials = await db
              .select()
              .from(integrationCredential)
              .where(eq(integrationCredential.id, integration.id))
              .limit(1);

            if (updatedCredentials.length > 0) {
              const updatedCredential = updatedCredentials[0]!;
              accessToken = decryptToken(updatedCredential.encryptedAccessToken);

              // Re-validate with the refreshed token
              result = await validateProviderToken(
                integration.provider,
                accessToken,
                integration.metadata
              );

              if (result.isValid) {
                return {
                  isValid: true,
                  refreshed: true,
                };
              } else {
                logger.error("Re-validation failed after token refresh", {
                  provider: input.provider,
                  userId,
                  error: result.error,
                });
              }
            }
          } else {
            logger.error("Token refresh failed", {
              provider: input.provider,
              userId,
            });
          }

          // If we reach here, either refresh failed or re-validation failed
          // Update status to error (if not already updated by refreshCredential)
          await db
            .update(integrationCredential)
            .set({
              status: "error",
              updatedAt: new Date(),
            })
            .where(eq(integrationCredential.id, integration.id));

          return {
            isValid: false,
            error: result.error,
            refreshed: refreshSuccess,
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
});
