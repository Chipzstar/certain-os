# OAuth Providers

This directory contains modular OAuth provider implementations using a registry pattern.

## Architecture

### Separation of Concerns

The OAuth system is split into three main concerns:

1. **Provider Handlers** (`google.ts`, etc.)
   - Handle OAuth callbacks
   - Exchange codes for tokens
   - Store encrypted credentials
   - Provider-specific business logic

2. **Initiation Handlers** (`initiation.ts`)
   - Generate OAuth authorization URLs
   - Configure provider-specific scopes
   - Build authorization requests

3. **Provider Registry** (`index.ts`)
   - Central registry of all providers
   - Provider lookup and validation
   - Type-safe provider access

### Benefits

✅ **Modularity** - Each provider is self-contained
✅ **Composability** - Easy to add new providers
✅ **Maintainability** - Changes to one provider don't affect others
✅ **Testability** - Each provider can be tested independently
✅ **Type Safety** - Full TypeScript support with shared interfaces

## File Structure

```
providers/
├── README.md                 # This file
├── PROVIDER_TEMPLATE.md      # Template for adding new providers
├── index.ts                  # Provider registry (callbacks)
├── initiation.ts             # Initiation handlers registry
├── google.ts                 # Google OAuth (Gmail + Calendar)
└── [future providers]        # Salesforce, Slack, HubSpot, etc.
```

## How It Works

### OAuth Initiation Flow

```typescript
// 1. User clicks "Connect Gmail"
// 2. Frontend calls: GET /api/oauth/gmail

// 3. Route handler (route.ts):
const initiationHandler = getInitiationHandler("gmail");
const result = initiationHandler({ provider, redirectUri, state });
// Redirects to Google OAuth

// 4. Provider handler (initiation.ts):
export function initiateGmailOAuth(params) {
  return { authUrl: "https://accounts.google.com/..." };
}
```

### OAuth Callback Flow

```typescript
// 1. Google redirects: /api/oauth/gmail/callback?code=xxx

// 2. Route handler (callback/route.ts):
const providerHandler = getProviderHandler("gmail");
const result = await providerHandler({ code, userId, redirectUri });
// Redirects to onboarding

// 3. Provider handler (google.ts):
export async function handleGmailCallback(params) {
  // Exchange code for tokens
  // Encrypt tokens
  // Store in database
  return { success: true, redirectUrl: "/onboarding/..." };
}
```

## Adding a New Provider

See `PROVIDER_TEMPLATE.md` for step-by-step instructions.

**Quick Summary:**

1. Create `[provider].ts` with callback handler
2. Add initiation handler to `initiation.ts`
3. Register in `index.ts` and `initiation.ts`
4. Add environment variables
5. Test!

## Current Providers

| Provider | Status | File | Scopes |
|----------|--------|------|--------|
| Gmail | ✅ Implemented | `google.ts` | `gmail.readonly`, `userinfo.email` |
| Calendar | ✅ Implemented | `google.ts` | `calendar.readonly`, `userinfo.email` |
| Salesforce | ⏳ Planned | - | TBD |
| Slack | ⏳ Planned | - | TBD |
| HubSpot | ⏳ Planned | - | TBD |

## Type Definitions

### OAuthCallbackParams

```typescript
interface OAuthCallbackParams {
  code: string;        // Authorization code from provider
  provider: string;    // Provider name (e.g., "gmail")
  userId: string;      // Current user ID
  redirectUri: string; // OAuth redirect URI
}
```

### OAuthCallbackResult

```typescript
interface OAuthCallbackResult {
  success: boolean;    // Whether OAuth succeeded
  redirectUrl: string; // Where to redirect user
  error?: string;      // Error message if failed
}
```

### OAuthInitiationParams

```typescript
interface OAuthInitiationParams {
  provider: string;    // Provider name
  redirectUri: string; // OAuth redirect URI
  state: string;       // CSRF state parameter
}
```

### OAuthInitiationResult

```typescript
interface OAuthInitiationResult {
  authUrl: string;     // OAuth authorization URL
}
```

## Provider Handler Requirements

Each provider handler must:

1. ✅ Export a function matching `OAuthProviderHandler` type
2. ✅ Exchange authorization code for tokens
3. ✅ Encrypt tokens before storage
4. ✅ Handle both new connections and reconnections
5. ✅ Log all operations for debugging
6. ✅ Return proper success/error results
7. ✅ Handle missing refresh tokens gracefully

## Initiation Handler Requirements

Each initiation handler must:

1. ✅ Export a function matching `OAuthInitiationHandler` type
2. ✅ Build provider-specific OAuth URL
3. ✅ Include all required scopes
4. ✅ Include state parameter for CSRF protection
5. ✅ Request offline access for refresh tokens
6. ✅ Force consent to ensure refresh token

## Testing

Each provider should have:

- Unit tests for token exchange
- Integration tests for full OAuth flow
- Tests for reconnection scenarios
- Tests for error handling
- Tests for token refresh

## Security Considerations

✅ **Token Encryption** - All tokens encrypted with Fernet
✅ **CSRF Protection** - State parameter verified
✅ **User Verification** - User ID checked in callback
✅ **Session Validation** - Active session required
✅ **Secure Storage** - Tokens never logged or exposed
✅ **Error Handling** - No sensitive data in error messages

## Performance

- Provider handlers are lazy-loaded
- Registry lookup is O(1)
- No unnecessary database queries
- Efficient token encryption/decryption

## Future Improvements

- [ ] Add provider-specific token refresh handlers
- [ ] Implement provider health checks
- [ ] Add provider-specific error types
- [ ] Create provider testing utilities
- [ ] Add provider metrics and monitoring
- [ ] Support multiple OAuth versions per provider
- [ ] Add provider-specific configuration options

## Related Files

- `/src/app/api/oauth/[provider]/route.ts` - OAuth initiation route
- `/src/app/api/oauth/[provider]/callback/route.ts` - OAuth callback route
- `/src/lib/oauth/oauth-utils.ts` - Shared OAuth utilities
- `/src/server/crypto.ts` - Token encryption
- `/src/server/services/token-refresh.ts` - Token refresh service

