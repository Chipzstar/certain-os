import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "~/server/db";
import { user, session, account, verification } from "~/server/db/schema";
import { env } from "~/env";
import bcrypt from "bcrypt";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification,
    },
  }),
  user: {
    additionalFields: {
      metadata: {
        type: "json",
        required: false,
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    // Disable signup from the public endpoints
    autoSignIn: false,
    password: {
      hash: async (password) => {
        return await bcrypt.hash(password, 10);
      },
      verify: async ({ hash, password }) => {
        return await bcrypt.compare(password, hash);
      }
    },
  },
  // Disable default signup endpoint
  socialProviders: {},
  trustedOrigins: [env.BETTER_AUTH_URL],
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  plugins: [
    admin({
      // Optional: Specify default admin user IDs
      // adminUserIds: ["admin-user-id-here"],
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;

