import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { db } from "~/server/db";
import { user, integrationCredential, team, teamMember } from "~/server/db/schema";
import { eq, and } from "drizzle-orm";
import { hasSalesforceAccess } from "~/lib/oauth/providers/salesforce";

export const onboardingRouter = createTRPCRouter({
  // Get onboarding progress for the current user
  getProgress: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;
    
    // Get user's onboarding status
    const userData = await db
      .select({ onboardingCompleted: user.onboardingCompleted })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    // Get user's team information
    const teamInfo = await db
      .select({
        teamId: teamMember.teamId,
        managerId: team.managerId,
      })
      .from(teamMember)
      .innerJoin(team, eq(teamMember.teamId, team.id))
      .where(eq(teamMember.userId, userId))
      .limit(1);

    const isManager = teamInfo.length > 0 && teamInfo[0]?.managerId === userId;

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
    const hasSalesforce = await hasSalesforceAccess(userId);
    if (hasSalesforce) {
      connectedProviders.push("salesforce");
    }
    
    // Required integrations for BDRs
    const requiredIntegrations = ["gmail", "calendar", "salesforce", "slack"] as const;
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
      provider: z.enum(["gmail", "calendar", "hubspot", "salesforce", "slack"])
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
      provider: z.enum(["gmail", "calendar", "hubspot", "salesforce", "slack"]),
      accessToken: z.string(),
      refreshToken: z.string().optional(),
      expiresAt: z.date().optional(),
      scopes: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      
      // In a real implementation, tokens would be encrypted before storage
      await db.insert(integrationCredential).values({
        id: `${userId}_${input.provider}_${Date.now()}`,
        userId,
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
      provider: z.enum(["gmail", "calendar", "hubspot", "salesforce", "slack"])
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
});