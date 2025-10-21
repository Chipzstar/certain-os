import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { hasSalesforceAccess } from "~/lib/oauth/providers/salesforce";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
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
    // logger.debug("hasSalesforce", hasSalesforce);

    // Combine personal and company integrations
    const allIntegrations = new Map();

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
        connected: true,
      });
    }

    return {
      integrations: Array.from(allIntegrations.values()),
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
});
