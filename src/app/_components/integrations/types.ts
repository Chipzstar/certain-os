import { z } from "zod";

import type { IntegrationIdSchema, IntegrationConfigSchema, IntegrationDataSchema } from "~/server/validators/integrations";


export type IntegrationId = z.infer<typeof IntegrationIdSchema>;


export type IntegrationConfig = z.infer<typeof IntegrationConfigSchema>;


export type IntegrationData = z.infer<typeof IntegrationDataSchema>;
