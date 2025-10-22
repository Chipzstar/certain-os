# OAuth Implementation Guide

## Overview

This document describes the OAuth 2.0 implementation for BDR onboarding integrations. The system supports Google OAuth (Gmail + Calendar), Salesforce, and Slack integrations with automatic token refresh.

## Architecture

### Components

1. **OAuth Initiation** (`/api/oauth/[provider]`)
   - Generates secure OAuth authorization URLs
   - Creates CSRF-protected state parameters
   - Redirects users to provider authorization pages

2. **OAuth Callback** (`/api/oauth/[provider]/callback`)
   - Handles OAuth redirect after user authorization
   - Exchanges authorization codes for tokens
   - Encrypts and stores tokens in database
   - Supports both new connections and reconnections

3. **Token Encryption** (`src/server/crypto.ts`)
   - Fernet-compatible encryption (AES-128-CBC + HMAC-SHA256)
   - Compatible with Python backend encryption
   - Secure token storage in PostgreSQL

4. **Token Refresh** (`src/server/services/token-refresh.ts`)
   - Background service for automatic token refresh
   - Refreshes tokens before expiration
   - Handles refresh failures gracefully
   - Can be triggered via cron endpoint

5. **OAuth Utilities** (`src/lib/oauth/oauth-utils.ts`)
   - State parameter generation and verification
   - Provider-specific OAuth URL generation
   - Token exchange and refresh functions

## Google OAuth (Gmail + Calendar)

### Setup

1. **Create OAuth Client**
   - Go to Google Cloud Console
   - Enable Gmail API and Calendar API
   - Create OAuth 2.0 Web Application credentials
   - Add authorized redirect URIs:
     - Local: 
       - `http://localhost:3000/api/oauth/gmail/callback`
       - `http://localhost:3000/api/oauth/calendar/callback`
     - Production: 
       - `https://your-domain.com/api/oauth/gmail/callback`
       - `https://your-domain.com/api/oauth/calendar/callback`

2. **Environment Variables**
   ```env
   GOOGLE_OAUTH_CLIENT_ID=your-client-id
   GOOGLE_OAUTH_CLIENT_SECRET=your-client-secret
   OAUTH_ENCRYPTION_KEY=your-fernet-key
   ```

3. **Generate Encryption Key**
   ```typescript
   import { generateEncryptionKey } from "~/server/crypto";
   const key = generateEncryptionKey();
   // Use this key for OAUTH_ENCRYPTION_KEY in both Next.js and Python
   ```

### OAuth Flow

1. **User clicks "Connect Gmail" or "Connect Calendar"**
   - Frontend redirects to `/api/oauth/google`
   - Backend generates secure state parameter
   - User redirected to Google OAuth consent screen

2. **User authorizes application**
   - Google redirects back to `/api/oauth/google/callback?code=...&state=...`
   - Backend verifies state (CSRF protection)
   - Backend exchanges code for tokens

3. **Tokens stored**
   - Access token and refresh token encrypted using Fernet
   - Stored in `integration_credential` table
   - Separate rows for Gmail and Calendar (same tokens, different providers)

4. **Token refresh**
   - Automatic refresh 5 minutes before expiration
   - Cron job calls `/api/cron/refresh-tokens` every 15 minutes
   - On-demand refresh on auth errors

### Scopes Requested

**Gmail Scopes:**
- `https://www.googleapis.com/auth/gmail.readonly` - Read Gmail emails
- `https://www.googleapis.com/auth/userinfo.email` - Get user email

**Calendar Scopes:**
- `https://www.googleapis.com/auth/calendar.readonly` - Read calendar events
- `https://www.googleapis.com/auth/userinfo.email` - Get user email

### Separate OAuth Flows

Gmail and Calendar use **separate OAuth flows**, each requesting only the scopes it needs. Each provider stores its own tokens independently in the database.

## Token Security

### Encryption Details

**Fernet Format:**
- Version: 0x80 (1 byte)
- Timestamp: Unix timestamp (8 bytes, big-endian)
- IV: Random initialization vector (16 bytes)
- Ciphertext: Encrypted data (variable length)
- HMAC: HMAC-SHA256 signature (32 bytes)

**Algorithm:**
- Encryption: AES-128-CBC with PKCS7 padding
- Authentication: HMAC-SHA256
- Key: 32 bytes (16 for signing, 16 for encryption)

### Python Compatibility

The encryption scheme is **fully compatible** with Python's `cryptography.fernet.Fernet`:

```python
from cryptography.fernet import Fernet

# Use same OAUTH_ENCRYPTION_KEY
cipher = Fernet(encryption_key.encode())

# Decrypt tokens stored by Next.js
decrypted = cipher.decrypt(encrypted_token.encode()).decode()
```

## Token Refresh

### Background Refresh

Tokens are automatically refreshed by a cron job:

```bash
# Set up cron to call every 15 minutes
curl -X POST https://your-domain.com/api/cron/refresh-tokens \
  -H "X-API-Key: your-api-key"
```

The refresh service:
1. Queries credentials expiring within 5 minutes
2. Decrypts refresh tokens
3. Calls provider token refresh endpoint
4. Encrypts and stores new tokens
5. Updates `lastRefreshed` timestamp

### On-Demand Refresh

When an API call fails with auth error, you can manually refresh:

```typescript
import { refreshUserToken } from "~/server/services/token-refresh";

const success = await refreshUserToken(userId, "gmail");
if (success) {
  // Retry the API call
}
```

## Error Handling

### OAuth Errors

| Error | Cause | User Action |
|-------|-------|-------------|
| `access_denied` | User denied permission | Try again |
| `invalid_state` | CSRF attack or expired state | Refresh page and retry |
| `no_code` | Provider didn't return code | Contact support |
| `provider_mismatch` | State parameter tampered | Refresh page and retry |
| `user_mismatch` | Session changed during OAuth | Sign in and retry |
| `connection_failed` | Network or provider error | Try again later |

### Token Refresh Errors

When token refresh fails:
1. Credential status set to `expired`
2. User notified to reconnect
3. Frontend shows reconnect button

## Database Schema

```typescript
export const integrationCredential = createTable("integration_credential", {
  id: text("id").primaryKey(),
  userId: text("userId").references(() => user.id),
  provider: text("provider", { 
    enum: ["gmail", "calendar", "salesforce", "slack", "hubspot"] 
  }).notNull(),
  scope: text("scope", { enum: ["user", "team", "company"] }).notNull(),
  encryptedAccessToken: text("encryptedAccessToken").notNull(),
  encryptedRefreshToken: text("encryptedRefreshToken"),
  tokenExpiresAt: timestamp("tokenExpiresAt"),
  scopes: text("scopes"), // JSON array of granted scopes
  status: text("status", { 
    enum: ["active", "expired", "revoked", "error"] 
  }).notNull().default("active"),
  lastSyncedAt: timestamp("lastSyncedAt"),
  lastRefreshed: timestamp("lastRefreshed"),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});
```

## Testing

### Manual Testing

1. **Test OAuth Flow**
   ```bash
   # Start dev server
   pnpm dev
   
   # Navigate to onboarding
   open http://localhost:3000/onboarding/integrations
   
   # Click "Connect Gmail" and authorize
   # Verify tokens stored in database
   ```

2. **Test Token Encryption**
   ```typescript
   import { encryptToken, decryptToken } from "~/server/crypto";
   
   const original = "test-token-123";
   const encrypted = encryptToken(original);
   const decrypted = decryptToken(encrypted);
   
   console.assert(original === decrypted, "Encryption roundtrip failed");
   ```

3. **Test Token Refresh**
   ```bash
   # Manually trigger refresh
   curl -X POST http://localhost:3000/api/cron/refresh-tokens \
     -H "X-API-Key: your-api-key"
   ```

### Production Deployment

1. **Set Environment Variables**
   - Add OAuth credentials to Doppler/Secret Manager
   - Ensure OAUTH_ENCRYPTION_KEY matches Python backend

2. **Configure Redirect URIs**
   - Add production redirect URIs to Google Cloud Console
   - Format: `https://your-domain.com/api/oauth/google/callback`

3. **Set Up Cron Job**
   - Use Vercel Cron, Cloud Scheduler, or similar
   - Call `/api/cron/refresh-tokens` every 15 minutes
   - Include API key in `X-API-Key` header

## Zoom OAuth (Meetings)

### Setup

1. **Create Zoom OAuth App**
   - Go to Zoom App Marketplace
   - Create OAuth App (Account-level app)
   - Add authorized redirect URIs:
     - Local: `http://localhost:3000/api/oauth/zoom/callback`
     - Production: `https://your-domain.com/api/oauth/zoom/callback`

2. **Environment Variables**
   ```env
   ZOOM_OAUTH_CLIENT_ID=your-client-id
   ZOOM_OAUTH_CLIENT_SECRET=your-client-secret
   OAUTH_ENCRYPTION_KEY=your-fernet-key
   ```

### OAuth Flow

1. **User clicks "Connect Zoom"**
   - Frontend redirects to `/api/oauth/zoom`
   - Backend generates secure state parameter
   - User redirected to Zoom OAuth consent screen

2. **User authorizes application**
   - Zoom redirects back to `/api/oauth/zoom/callback?code=...&state=...`
   - Backend verifies state (CSRF protection)
   - Backend exchanges code for tokens using Basic authentication

3. **Tokens stored**
   - Access token and refresh token encrypted using Fernet
   - Stored in `integration_credential` table
   - Provider set to "zoom", scope set to "user"

4. **Token refresh**
   - Automatic refresh before expiration
   - Uses refresh token to get new access token
   - Updates stored credentials with new tokens

### Scopes Requested

**Zoom Scopes:**
- `meeting:read` - Read meeting details
- `recording:read` - Access meeting recordings
- `user:read` - Get user profile information

### User-Level OAuth

Zoom uses **user-level OAuth**, meaning each BDR connects their own Zoom account. This is similar to Gmail and Calendar integrations.

### Authentication Method

Zoom OAuth uses **Basic Authentication** for token exchange:
- Client ID and Secret are base64-encoded
- Sent in Authorization header as `Basic {credentials}`
- Different from Google/Salesforce which use form parameters

## Future Improvements

- [ ] Add token revocation on user logout
- [ ] Implement OAuth token caching for performance
- [ ] Add metrics for token refresh success rates
- [ ] Implement exponential backoff for refresh failures
- [ ] Add user notifications for expired credentials

## Related Files

- `/src/server/crypto.ts` - Token encryption utilities
- `/src/lib/oauth/oauth-utils.ts` - OAuth helper functions
- `/src/lib/oauth/providers/google.ts` - Google OAuth (Gmail/Calendar)
- `/src/lib/oauth/providers/salesforce.ts` - Salesforce OAuth
- `/src/lib/oauth/providers/slack.ts` - Slack OAuth
- `/src/lib/oauth/providers/zoom.ts` - Zoom OAuth
- `/src/lib/oauth/providers/initiation.ts` - OAuth initiation handlers
- `/src/lib/oauth/providers/index.ts` - Provider registry
- `/src/app/api/oauth/[provider]/route.ts` - OAuth initiation endpoint
- `/src/app/api/oauth/[provider]/callback/route.ts` - OAuth callback endpoint
- `/src/server/services/token-refresh.ts` - Token refresh service
- `/src/app/api/cron/refresh-tokens/route.ts` - Cron endpoint
- `/src/app/onboarding/integrations/onboarding-integrations-page.tsx` - Frontend UI


