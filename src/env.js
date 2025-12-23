import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    DATABASE_URL: z.string().url(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    BETTER_AUTH_URL: z.string().url(),
    BETTER_AUTH_SECRET: z.string(),
    PYTHON_BACKEND_URL: z.string().url(),
    RESEND_API_KEY: z.string(),
    GCP_SERVICE_ACCOUNT_KEY: z.string().transform((val) => JSON.parse(val)),
    GOOGLE_OAUTH_CLIENT_ID: z.string(),
    GOOGLE_OAUTH_CLIENT_SECRET: z.string(),
    MICROSOFT_OAUTH_CLIENT_ID: z.string().optional(),
    MICROSOFT_OAUTH_CLIENT_SECRET: z.string().optional(),
    SALESFORCE_OAUTH_CLIENT_ID: z.string(),
    SALESFORCE_OAUTH_CLIENT_SECRET: z.string(),
    SLACK_OAUTH_CLIENT_ID: z.string(),
    SLACK_OAUTH_CLIENT_SECRET: z.string(),
    ZOOM_OAUTH_CLIENT_ID: z.string(),
    ZOOM_OAUTH_CLIENT_SECRET: z.string(),
    SALESLOFT_OAUTH_CLIENT_ID: z.string(),
    SALESLOFT_OAUTH_CLIENT_SECRET: z.string(),
    OAUTH_ENCRYPTION_KEY: z.string(), // Fernet key (32 bytes, base64url encoded)
    PYTHON_BACKEND_API_KEY: z.string(), // API key for calling Python backend
    RECALL_AI_WEBHOOK_SECRET: z.string(), // Recall.ai webhook signature verification
    RECALL_AI_API_KEY: z.string(), // Recall.ai API key
    RECALL_AI_BASE_URL: z.string().url().default("https://us-west-2.recall.ai"), // Recall.ai API base URL
    TRUSTED_ORIGINS: z.string().default("").transform((val) => val.split(",")),
    WEBHOOK_SECRET: z.string(), // Shared secret for webhook signature verification
    DEV_WEBHOOK_BASE_URL: z.string().url().optional(),
    DOPPLER_PROJECT: z.string(),
    DOPPLER_ENVIRONMENT: z.enum(["loc", "dev", "stg", "prd"]).default("loc"),
    DOPPLER_CONFIG: z.string(),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    NEXT_PUBLIC_BETTER_AUTH_URL: z.string().url().optional(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    PYTHON_BACKEND_URL: process.env.PYTHON_BACKEND_URL,
    NEXT_PUBLIC_BETTER_AUTH_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    GCP_SERVICE_ACCOUNT_KEY: process.env.GCP_SERVICE_ACCOUNT_KEY,
    GOOGLE_OAUTH_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID,
    GOOGLE_OAUTH_CLIENT_SECRET: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    MICROSOFT_OAUTH_CLIENT_ID: process.env.MICROSOFT_OAUTH_CLIENT_ID,
    MICROSOFT_OAUTH_CLIENT_SECRET: process.env.MICROSOFT_OAUTH_CLIENT_SECRET,
    SALESFORCE_OAUTH_CLIENT_ID: process.env.SALESFORCE_OAUTH_CLIENT_ID,
    SALESFORCE_OAUTH_CLIENT_SECRET: process.env.SALESFORCE_OAUTH_CLIENT_SECRET,
    SLACK_OAUTH_CLIENT_ID: process.env.SLACK_OAUTH_CLIENT_ID,
    SLACK_OAUTH_CLIENT_SECRET: process.env.SLACK_OAUTH_CLIENT_SECRET,
    ZOOM_OAUTH_CLIENT_ID: process.env.ZOOM_OAUTH_CLIENT_ID,
    ZOOM_OAUTH_CLIENT_SECRET: process.env.ZOOM_OAUTH_CLIENT_SECRET,
    SALESLOFT_OAUTH_CLIENT_ID: process.env.SALESLOFT_OAUTH_CLIENT_ID,
    SALESLOFT_OAUTH_CLIENT_SECRET: process.env.SALESLOFT_OAUTH_CLIENT_SECRET,
    OAUTH_ENCRYPTION_KEY: process.env.OAUTH_ENCRYPTION_KEY,
    PYTHON_BACKEND_API_KEY: process.env.PYTHON_BACKEND_API_KEY,
    RECALL_AI_WEBHOOK_SECRET: process.env.RECALL_AI_WEBHOOK_SECRET,
    RECALL_AI_API_KEY: process.env.RECALL_AI_API_KEY,
    RECALL_AI_BASE_URL: process.env.RECALL_AI_BASE_URL,
    TRUSTED_ORIGINS: process.env.TRUSTED_ORIGINS,
    WEBHOOK_SECRET: process.env.WEBHOOK_SECRET,
    DEV_WEBHOOK_BASE_URL: process.env.DEV_WEBHOOK_BASE_URL,
    DOPPLER_PROJECT: process.env.DOPPLER_PROJECT,
    DOPPLER_ENVIRONMENT: process.env.DOPPLER_ENVIRONMENT,
    DOPPLER_CONFIG: process.env.DOPPLER_CONFIG
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
