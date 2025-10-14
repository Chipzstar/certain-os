import { createTRPCRouter, publicProcedure } from "../trpc";

export const healthcheckRouter = createTRPCRouter({
  health: publicProcedure.query(async ({ ctx }) => {
    console.log(ctx.session);
    return {
      status: "ok",
    };
  }),
});