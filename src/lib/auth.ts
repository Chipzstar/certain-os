import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { sso } from "@better-auth/sso";
import { db } from "~/server/db";
import { user, session, account, verification, ssoProvider } from "~/server/db/schema";
import { env } from "~/env";
import bcrypt from "bcrypt";
import { Resend } from "resend";
import { PasswordResetEmail } from "~/app/_components/emails/password-reset-email";
import { logger } from "./logger";
import { nextCookies } from "better-auth/next-js";

const resend = new Resend(env.RESEND_API_KEY);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification,
      ssoProvider,
    },
  }),
  user: {
    additionalFields: {
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      metadata: {
        type: "json",
        required: false,
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: false,
    password: {
      hash: async (password) => {
        return await bcrypt.hash(password, 10);
      },
      verify: async ({ hash, password }) => {
        return await bcrypt.compare(password, hash);
      }
    },
    sendResetPassword: async ({ user, url }) => {
      try {
        await resend.emails.send({
          from: 'CertainAI <no-reply@withcertain.ai>',
          to: user.email,
          subject: 'Reset your password',
          react: PasswordResetEmail({
            username: user.name,
            resetLink: url,
            companyName: 'CertainAI',
          }),
        });
      } catch (error) {
        console.error('Failed to send password reset email:', error);
        throw error;
      }
    },
    onPasswordReset: async ({ user }) => {
      logger.info("Password reset email sent to user:", user.email);
    },
  },
  socialProviders: {},
  trustedOrigins: [env.BETTER_AUTH_URL, "https://present-shepherd-shining.ngrok-free.app"],
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  plugins: [
    admin({
      // Optional: Specify default admin user IDs
      // adminUserIds: ["admin-user-id-here"],
    }),
    sso({
      // Enable user provisioning for SSO users
      provisionUser: async ({ user, userInfo: _userInfo }) => {
        logger.info("Provisioning SSO user:", user.email);
        // Additional user provisioning logic can be added here
        // For example, sync with external systems, set default roles, etc.
      },
      // Organization provisioning (if using organizations)
      organizationProvisioning: {
        disabled: false,
        defaultRole: "member",
      },
      // Trust email verification from SSO providers
      trustEmailVerified: true,
      // Allow implicit sign up for new users from SSO
      disableImplicitSignUp: false,
    }),
    nextCookies()
  ],
});

export type Session = typeof auth.$Infer.Session;

