import { healthcheckRouter } from "./routers/healthcheck";
import { meetingsRouter } from "./routers/meetings";
import { callsRouter } from "./routers/calls";
import { emailsRouter } from "./routers/emails";
import { teamsRouter } from "./routers/teams";
import { invitesRouter } from "./routers/invites";
import { adminRouter } from "./routers/admin";
import { reportsRouter } from "./routers/reports";
import { onboardingRouter } from "./routers/onboarding";
import { integrationsRouter } from "./routers/integrations";
import { accountsRouter } from "./routers/accounts";
import { agentsRouter } from "./routers/agents";
import { briefPreferencesRouter } from "./routers/brief-preferences";
import { draftsRouter } from "./routers/drafts";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 * 
 * Use protectedProcedure for authenticated endpoints.
 * Use managerProcedure for BDM/admin-only endpoints.
 */
export const appRouter = createTRPCRouter({
  healthcheck: healthcheckRouter,
  meetings: meetingsRouter,
  calls: callsRouter,
  emails: emailsRouter,
  teams: teamsRouter,
  invites: invitesRouter,
  admin: adminRouter,
  reports: reportsRouter,
  onboarding: onboardingRouter,
  integrations: integrationsRouter,
  accounts: accountsRouter,
  agents: agentsRouter,
  briefPreferences: briefPreferencesRouter,
  drafts: draftsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
