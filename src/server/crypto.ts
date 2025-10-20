/**
 * Token encryption/decryption utilities for OAuth credentials.
 * 
 * Uses Fernet encryption to ensure compatibility with Python backend.
 * Python uses cryptography.fernet.Fernet, which is a symmetric encryption
 * scheme based on AES-128-CBC with HMAC-SHA256 for authentication.
 * 
 * Fernet format:
 * - Version (1 byte): 0x80
 * - Timestamp (8 bytes): current time in seconds since epoch
 * - IV (16 bytes): random initialization vector
 * - Ciphertext (variable): encrypted data (AES-128-CBC with PKCS7 padding)
 * - HMAC (32 bytes): HMAC-SHA256 of version + timestamp + IV + ciphertext
 * 
 * The entire token is base64url encoded.
 */

import crypto from "crypto";
import { env } from "~/env";

const FERNET_VERSION = 0x80;

/**
 * Encrypt a token using Fernet-compatible encryption.
 * Compatible with Python's cryptography.fernet.Fernet.
 * 
 * @param token - The plaintext token to encrypt
 * @returns Base64url encoded Fernet token
 */
export function encryptToken(token: string): string {
  try {
    // Get encryption key (should be base64url encoded 32-byte key)
    const encryptionKey = env.OAUTH_ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error("OAUTH_ENCRYPTION_KEY not configured");
    }

    // Decode the base64url key to get the raw 32-byte key
    const key = Buffer.from(encryptionKey, "base64url");
    if (key.length !== 32) {
      throw new Error("OAUTH_ENCRYPTION_KEY must be 32 bytes when decoded");
    }

    // Fernet uses the first 16 bytes for encryption (AES-128), last 16 for HMAC signing
    const signingKey = key.subarray(0, 16);
    const encryptionKeyBytes = key.subarray(16, 32);

    // Generate timestamp (8 bytes, big-endian)
    const timestamp = Math.floor(Date.now() / 1000);
    const timestampBuffer = Buffer.alloc(8);
    // Write as big-endian 64-bit integer
    timestampBuffer.writeBigUInt64BE(BigInt(timestamp));

    // Generate random IV (16 bytes for AES-128-CBC)
    const iv = crypto.randomBytes(16);

    // Pad plaintext using PKCS7 padding
    const plaintext = Buffer.from(token, "utf8");
    const blockSize = 16;
    const paddingLength = blockSize - (plaintext.length % blockSize);
    const paddedPlaintext = Buffer.concat([
      plaintext,
      Buffer.alloc(paddingLength, paddingLength),
    ]);

    // Encrypt using AES-128-CBC
    const cipher = crypto.createCipheriv("aes-128-cbc", encryptionKeyBytes, iv);
    cipher.setAutoPadding(false); // We handle padding manually
    const ciphertext = Buffer.concat([
      cipher.update(paddedPlaintext),
      cipher.final(),
    ]);

    // Construct basic parts (version + timestamp + iv + ciphertext)
    const basicParts = Buffer.concat([
      Buffer.from([FERNET_VERSION]),
      timestampBuffer,
      iv,
      ciphertext,
    ]);

    // Create HMAC-SHA256 signature
    const hmac = crypto.createHmac("sha256", signingKey);
    hmac.update(basicParts);
    const signature = hmac.digest();

    // Combine all parts
    const fernetToken = Buffer.concat([basicParts, signature]);

    // Return base64url encoded token
    return fernetToken.toString("base64url");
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

    // Decode the base64url key to get the raw 32-byte key
    const key = Buffer.from(encryptionKey, "base64url");
    if (key.length !== 32) {
      throw new Error("OAUTH_ENCRYPTION_KEY must be 32 bytes when decoded");
    }

    // Fernet uses the first 16 bytes for signing, last 16 for encryption
    const signingKey = key.subarray(0, 16);
    const encryptionKeyBytes = key.subarray(16, 32);

    // Decode the Fernet token
    const fernetToken = Buffer.from(encryptedToken, "base64url");

    // Minimum length check (1 + 8 + 16 + 16 + 32 = 73 bytes minimum)
    if (fernetToken.length < 73) {
      throw new Error("Invalid Fernet token: too short");
    }

    // Split into parts
    const version = fernetToken[0];
    const timestampBuffer = fernetToken.subarray(1, 9);
    const iv = fernetToken.subarray(9, 25);
    const ciphertext = fernetToken.subarray(25, fernetToken.length - 32);
    const receivedSignature = fernetToken.subarray(fernetToken.length - 32);

    // Verify version
    if (version !== FERNET_VERSION) {
      throw new Error(`Invalid Fernet version: ${version}`);
    }

    // Verify HMAC signature
    const basicParts = fernetToken.subarray(0, fernetToken.length - 32);
    const hmac = crypto.createHmac("sha256", signingKey);
    hmac.update(basicParts);
    const computedSignature = hmac.digest();

    if (!crypto.timingSafeEqual(receivedSignature, computedSignature)) {
      throw new Error("Invalid Fernet token: signature verification failed");
    }

    // Optional: Check timestamp (Fernet tokens can have TTL)
    // For now, we skip TTL checking as Python backend doesn't enforce it

    // Decrypt using AES-128-CBC
    const decipher = crypto.createDecipheriv("aes-128-cbc", encryptionKeyBytes, iv);
    decipher.setAutoPadding(false); // We handle padding manually
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    // Remove PKCS7 padding
    const paddingLength = decrypted[decrypted.length - 1];
    if (!paddingLength || paddingLength > 16) {
      throw new Error("Invalid padding");
    }

    // Verify padding bytes
    for (let i = 0; i < paddingLength; i++) {
      if (decrypted[decrypted.length - 1 - i] !== paddingLength) {
        throw new Error("Invalid padding");
      }
    }

    const plaintext = decrypted.subarray(0, decrypted.length - paddingLength);
    return plaintext.toString("utf8");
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


