import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { hasSalesforceAccess } from "~/lib/oauth/providers/salesforce";
import { hasSlackAccess, getTeamSlackIntegration, lookupSlackUserByEmail, hasSlackUserIdLinked } from "~/lib/oauth/providers/slack";
import { hasSalesloftAccess, getTeamSalesloftIntegration, lookupSalesloftUserByEmail, hasSalesloftUserIdLinked } from "~/lib/oauth/providers/salesloft";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { db } from "~/server/db";
import { integrationCredential, user } from "~/server/db/schema";
import { IntegrationIdSchema } from "~/server/validators/integrations";
import { decryptToken } from "~/server/crypto";
import { TRPCError } from "@trpc/server";

export const onboardingRouter = createTRPCRouter({
  // Get onboarding progress for the current user
  getProgress: protectedProcedure.query(async ({ ctx }) => {
    const { user: { id: userId }, teamId, isManager } = ctx;

    // Get user's onboarding status
    const userData = await db
      .select({ onboardingCompleted: user.onboardingCompleted })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    // Get connected integrations for this user (personal)
    const connectedIntegrations = await db
      .select({ provider: integrationCredential.provider })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.userId, userId),
          eq(integrationCredential.status, "active"),
          eq(integrationCredential.scope, "user")
        )
      );

    const connectedProviders = connectedIntegrations.map(cred => cred.provider);

    // Check for company-level Salesforce access
    const hasSalesforce = await hasSalesforceAccess(teamId);
    if (hasSalesforce) {
      connectedProviders.push("salesforce");
    }

    // Check for company-level Slack access AND if user has linked their Slack user ID
    const hasSlack = await hasSlackAccess(teamId);
    const hasSlackUserId = await hasSlackUserIdLinked(userId);
    if (hasSlack && hasSlackUserId) {
      connectedProviders.push("slack");
    }

    // Check for company-level Salesloft access AND if user has linked their Salesloft user ID
    const hasSalesloft = await hasSalesloftAccess(teamId);
    const hasSalesloftUserId = await hasSalesloftUserIdLinked(userId);
    if (hasSalesloft && hasSalesloftUserId) {
      connectedProviders.push("salesloft");
    }

    // Required integrations for BDRs
    const requiredIntegrations = ["gmail", "calendar", "salesforce", "slack", "salesloft"] as const;
    const connectedCount = requiredIntegrations.filter(provider =>
      connectedProviders.includes(provider)
    ).length;

    return {
      onboardingCompleted: userData[0]?.onboardingCompleted ?? false,
      connectedIntegrations: connectedProviders,
      requiredIntegrations,
      connectedCount,
      totalRequired: requiredIntegrations.length,
      progress: Math.round((connectedCount / requiredIntegrations.length) * 100),
      isManager,
      hasSalesforceAccess: hasSalesforce,
      hasSlackAccess: hasSlack,
      hasSalesloftAccess: hasSalesloft,
      hasSlackUserId,
      hasSalesloftUserId,
    };
  }),

  // Mark onboarding as completed
  completeOnboarding: protectedProcedure
    .mutation(async ({ ctx }) => {
      const userId = ctx.user.id;

      await db
        .update(user)
        .set({
          onboardingCompleted: true,
          updatedAt: new Date()
        })
        .where(eq(user.id, userId));

      return { success: true };
    }),

  // Get integration connection status
  getIntegrationStatus: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema
    }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const credential = await db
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

      return {
        connected: credential.length > 0,
        credential: credential[0] ?? null,
      };
    }),

  // Connect an integration (placeholder - actual OAuth flow would be handled separately)
  connectIntegration: protectedProcedure
    .input(z.object({
      provider: IntegrationIdSchema,
      accessToken: z.string(),
      refreshToken: z.string().optional(),
      expiresAt: z.date().optional(),
      scopes: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const teamId = ctx.teamId;

      // In a real implementation, tokens would be encrypted before storage
      await db.insert(integrationCredential).values({
        id: `${userId}_${input.provider}_${Date.now()}`,
        userId,
        teamId, // Always include teamId for user-scoped credentials
        provider: input.provider,
        scope: "user",
        encryptedAccessToken: input.accessToken, // Should be encrypted
        encryptedRefreshToken: input.refreshToken,
        tokenExpiresAt: input.expiresAt,
        scopes: JSON.stringify(input.scopes ?? []),
        status: "active",
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return { success: true };
    }),

  // Disconnect an integration
  disconnectIntegration: protectedProcedure
    .input(z.object({
      provider: z.enum(["gmail", "calendar", "hubspot", "salesforce", "slack", "zoom", "salesloft"])
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      await db
        .update(integrationCredential)
        .set({
          status: "revoked",
          updatedAt: new Date()
        })
        .where(
          and(
            eq(integrationCredential.userId, userId),
            eq(integrationCredential.provider, input.provider)
          )
        );

      return { success: true };
    }),

  // Link Slack user ID by email lookup
  linkSlackUser: protectedProcedure
    .input(z.object({
      email: z.string().email("Please enter a valid email address"),
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId } = ctx;

      if (!teamId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You must be part of a team to link Slack",
        });
      }

      // Get company-level Slack integration for the team
      const slackIntegration = await getTeamSlackIntegration(teamId);

      if (!slackIntegration) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Your team hasn't connected Slack yet. Please ask your manager to connect Slack first.",
        });
      }

      // Decrypt the bot token
      const botToken = decryptToken(slackIntegration.encryptedAccessToken);

      // Look up the user by email
      const slackUserId = await lookupSlackUserByEmail(botToken, input.email);

      if (!slackUserId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: `No Slack user found with email ${input.email}. Make sure you're using the email associated with your Slack account in this workspace.`,
        });
      }

      // Update user metadata with Slack user ID
      const currentUserData = await db
        .select({ metadata: user.metadata })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);

      const currentMetadata = currentUserData[0]?.metadata
        ? JSON.parse(currentUserData[0].metadata) as Record<string, unknown>
        : {};

      const updatedMetadata = {
        ...currentMetadata,
        slack_user_id: slackUserId,
      };

      await db
        .update(user)
        .set({
          metadata: JSON.stringify(updatedMetadata),
          updatedAt: new Date(),
        })
        .where(eq(user.id, userId));

      return {
        success: true,
        slackUserId,
      };
    }),

  // Link Salesloft user ID by email lookup
  linkSalesloftUser: protectedProcedure
    .input(z.object({
      email: z.string().email("Please enter a valid email address"),
    }))
    .mutation(async ({ ctx, input }) => {
      const { user: { id: userId }, teamId } = ctx;

      if (!teamId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You must be part of a team to link Salesloft",
        });
      }

      // Get company-level Salesloft integration for the team
      const salesloftIntegration = await getTeamSalesloftIntegration(teamId);

      if (!salesloftIntegration) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Your team hasn't connected Salesloft yet. Please ask your manager to connect Salesloft first.",
        });
      }

      // Decrypt the access token
      const accessToken = decryptToken(salesloftIntegration.encryptedAccessToken);

      // Look up the user by email
      const salesloftUserId = await lookupSalesloftUserByEmail(accessToken, input.email);

      if (!salesloftUserId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: `No Salesloft user found with email ${input.email}. Make sure you're using the email associated with your Salesloft account.`,
        });
      }

      // Update user metadata with Salesloft user ID
      const currentUserData = await db
        .select({ metadata: user.metadata })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);

      const currentMetadata = currentUserData[0]?.metadata
        ? JSON.parse(currentUserData[0].metadata) as Record<string, unknown>
        : {};

      const updatedMetadata = {
        ...currentMetadata,
        salesloft_user_id: salesloftUserId,
      };

      await db
        .update(user)
        .set({
          metadata: JSON.stringify(updatedMetadata),
          updatedAt: new Date(),
        })
        .where(eq(user.id, userId));

      return {
        success: true,
        salesloftUserId,
      };
    }),
});