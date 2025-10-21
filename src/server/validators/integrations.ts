import { z } from "zod";

export const integrationIds = [
    "gmail",
    "calendar",
    "salesforce",
    "slack",
    "hubspot",
    "zoom",
    "tableau",
    "salesloft",
    "linkedin",
] as const;

export const IntegrationIdSchema = z.enum(integrationIds);

export const IntegrationConfigSchema = z.object({
    id: IntegrationIdSchema,
    name: z.string(),
    icon: z.string(),
    iconBg: z.string(),
    description: z.string(),
    required: z.boolean(),
    companyWide: z.boolean().optional(),
});

export const IntegrationDataSchema = z.object({
    integrations: z.array(
        z.object({
            provider: z.string(),
            scope: z.string(),
            status: z.string(),
            lastSyncedAt: z.date().nullable(),
            tokenExpiresAt: z.date().nullable(),
            type: z.enum(["personal", "company"]),
            connected: z.boolean(),
        })
    ),
    isManager: z.boolean(),
    hasSalesforceAccess: z.boolean(),
});