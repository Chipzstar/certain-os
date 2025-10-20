#!/usr/bin/env tsx

/**
 * Generate a new Fernet encryption key for OAuth token storage.
 * 
 * This key MUST be shared between Next.js and Python backend for token compatibility.
 * 
 * Usage:
 *   pnpm tsx scripts/generate-encryption-key.ts
 */

import { generateEncryptionKey } from "../src/server/crypto";

function main() {
  console.log("Generating new OAuth encryption key...\n");
  
  const key = generateEncryptionKey();
  
  console.log("✓ Generated 32-byte Fernet key (base64url encoded)\n");
  console.log("Add this to your .env file (both Next.js and Python):\n");
  console.log(`OAUTH_ENCRYPTION_KEY=${key}\n`);
  console.log("⚠️  IMPORTANT:");
  console.log("  - Keep this key secret");
  console.log("  - Use the SAME key in both Next.js and Python backend");
  console.log("  - Never commit this key to version control");
  console.log("  - Store it in Doppler or Google Secret Manager for production\n");
}

main();

