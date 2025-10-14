import { healthcheckRouter } from "./routers/healthcheck";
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
