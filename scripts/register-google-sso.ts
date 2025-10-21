#!/usr/bin/env tsx

/**
 * Script to register Google Workspace as an SSO provider
 * 
 * This script registers Google Workspace as an OIDC provider for enterprise SSO.
 * Run this script after setting up your Google Cloud Console OAuth application.
 * 
 * Usage:
 *   pnpm register:google-sso
 * 
 * Environment variables required:
 *   - GOOGLE_OAUTH_CLIENT_ID
 *   - GOOGLE_OAUTH_CLIENT_SECRET
 *   - GOOGLE_WORKSPACE_DOMAIN (e.g., "company.com")
 */

import { auth } from "../src/lib/auth";
import { env } from "../src/env";
import { headers } from "next/headers";

async function registerGoogleSSO() {
  try {
    console.log("🔧 Registering Google Workspace SSO provider...");

    // Register Google Workspace as an OIDC provider
    const result = await auth.api.registerSSOProvider({
      body: {
        providerId: "google-workspace",
        issuer: "https://accounts.google.com",
        domain: env.GOOGLE_WORKSPACE_DOMAIN || "omnicentra.com",
        oidcConfig: {
          clientId: env.GOOGLE_OAUTH_CLIENT_ID,
          clientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET,
          authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
          tokenEndpoint: "https://oauth2.googleapis.com/token",
          jwksEndpoint: "https://www.googleapis.com/oauth2/v3/certs",
          discoveryEndpoint: "https://accounts.google.com/.well-known/openid-configuration",
          scopes: ["openid", "email", "profile"],
          pkce: true,
          mapping: {
            id: "sub",
            email: "email",
            emailVerified: "email_verified",
            name: "name",
            image: "picture",
            extraFields: {
              // Map additional Google Workspace fields if needed
              department: "department",
              role: "job_title",
              phone: "phone_number",
            }
          }
        }
      },
      headers: await headers()// headers: {
      //   // For admin operations, you might need to authenticate
      //   // This is a placeholder - adjust based on your admin authentication
      //   "Authorization": "Bearer admin-token"
      // }
    });

    console.log("✅ Google Workspace SSO provider registered successfully!");
    console.log("Provider ID:", result.providerId);
    console.log("Issuer:", result.issuer);
    
    console.log("\n📋 Next steps:");
    console.log("1. Configure your Google Cloud Console OAuth application");
    console.log("2. Set authorized redirect URI to: {BETTER_AUTH_URL}/api/auth/sso/callback/google-workspace");
    console.log("3. Test SSO login with a user from your domain");
    
  } catch (error) {
    console.error("❌ Failed to register Google Workspace SSO provider:");
    console.error(error);
    process.exit(1);
  }
}

// Check required environment variables
const requiredEnvVars = [
  'GOOGLE_OAUTH_CLIENT_ID',
  'GOOGLE_OAUTH_CLIENT_SECRET',
  'BETTER_AUTH_URL'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error("❌ Missing required environment variables:");
  missingEnvVars.forEach(envVar => console.error(`  - ${envVar}`));
  console.error("\nPlease set these environment variables and try again.");
  process.exit(1);
}

void registerGoogleSSO();

