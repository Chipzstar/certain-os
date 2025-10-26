/**
 * Token encryption/decryption utilities for OAuth credentials.
 * 
 * Uses fernet library for compatibility with Python's cryptography.fernet.Fernet.
 * This ensures full interoperability between TypeScript and Python implementations.
 */

import fernet from "fernet";
import crypto from "crypto";
import { env } from "~/env";

/**
 * Encrypt a token using Fernet-compatible encryption.
 * Compatible with Python's cryptography.fernet.Fernet.
 * 
 * @param token - The plaintext token to encrypt
 * @returns Base64url encoded Fernet token
 */
export function encryptToken(token: string): string {
  try {
    // Get encryption key
    const encryptionKey = env.OAUTH_ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error("OAUTH_ENCRYPTION_KEY not configured");
    }

    // Create Fernet secret and token
    const secret = new fernet.Secret(encryptionKey);
    const fernetToken = new fernet.Token({ secret, ttl: 0 });
    
    // Encrypt the token
    return fernetToken.encode(token);
  } catch (error) {
    console.error("Token encryption failed:", error);
    throw new Error("Failed to encrypt token");
  }
}

/**
 * Decrypt a Fernet token.
 * Compatible with Python's cryptography.fernet.Fernet.
 * 
 * @param encryptedToken - Base64url encoded Fernet token
 * @returns Decrypted plaintext token
 */
export function decryptToken(encryptedToken: string): string {
  try {
    // Get encryption key
    const encryptionKey = env.OAUTH_ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error("OAUTH_ENCRYPTION_KEY not configured");
    }

    // Create Fernet secret and token
    const secret = new fernet.Secret(encryptionKey);
    const fernetToken = new fernet.Token({ secret, token: encryptedToken, ttl: 0 });
    
    // Decrypt the token
    return fernetToken.decode();
  } catch (error) {
    console.error("Token decryption failed:", error);
    throw new Error("Failed to decrypt token");
  }
}

/**
 * Generate a new Fernet encryption key (32 random bytes, base64url encoded).
 * This should be run once and stored as OAUTH_ENCRYPTION_KEY environment variable.
 * 
 * @returns Base64url encoded 32-byte key
 */
export function generateEncryptionKey(): string {
  return crypto.randomBytes(32).toString("base64url");
}

