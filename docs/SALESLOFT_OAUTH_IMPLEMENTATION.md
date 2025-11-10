# Salesloft OAuth Implementation Guide

## Overview

Salesloft OAuth integration enables company-level call data synchronization for BDR teams. This integration connects to Salesloft's API to sync call activities, prospect information, and engagement data.

## Architecture

### Company-Level Integration Pattern

Salesloft follows a company-level OAuth pattern (similar to Salesforce):

- **Scope**: Company-level (`scope: "company"`)
- **Authentication**: Team managers only can initiate OAuth
- **Token Sharing**: All BDRs in the company share the same credentials
- **Storage**: Encrypted tokens stored in `integration_credential` table with `companyId` set to `teamId`

### Flow Diagram

```
Team Manager (BDM)
    ↓ Initiates OAuth
    ↓ Salesloft Authorization
    ↓ Code Exchange → Access Token + Refresh Token
    ↓ Encrypted Storage (company-level)
    ↓
All BDRs in Team → Access call data via shared credentials
```

## Setup Instructions

### 1. Create Salesloft OAuth Application

1. Log in to Salesloft as an administrator
2. Navigate to **Settings > Apps & Integrations**
3. Click **Create New App**
4. Configure the application:
   - **App Name**: "CertainAI BDM Dashboard"
   - **App Type**: OAuth 2.0
   - **Redirect URI**: `https://your-domain.com/api/oauth/salesloft/callback`
5. Note down the **Client ID** and **Client Secret**

### 2. Environment Variables

Add the following to your environment configuration:

```env
SALESLOFT_OAUTH_CLIENT_ID=your_client_id_here
SALESLOFT_OAUTH_CLIENT_SECRET=your_client_secret_here
```

### 3. Required Scopes

Salesloft OAuth application requires the following scopes:

- `calls.read` - Read call data and history
- `activities.read` - Read activity history
- `people.read` - Read prospect/person data

## Implementation Details

### OAuth Endpoints

- **Authorization URL**: `https://accounts.salesloft.com/oauth/authorize`
- **Token Exchange URL**: `https://accounts.salesloft.com/oauth/token`
- **API Base URL**: `https://api.salesloft.com/v2`

### Token Lifecycle

1. **Initial Authorization**: Team manager connects Salesloft account
2. **Access Token**: Valid for 2 hours — see [Salesloft OAuth docs](https://developer.salesloft.com/docs/platform/api-basics/oauth-authentication/)
3. **Refresh Token**: Long-lived token for automatic renewal; rotated on each use, so persist the latest token after every refresh to prevent auth failures
4. **Auto-Refresh**: Background service refreshes tokens before expiration

### Provider Handler

File: `src/lib/oauth/providers/salesloft.ts`

Key functions:
- `handleSalesloftCallback()` - Processes OAuth callback
- `hasSalesloftAccess()` - Checks if team has connected Salesloft

### OAuth Utilities

File: `src/lib/oauth/oauth-utils.ts`

Key functions:
- `exchangeSalesloftCode()` - Exchange authorization code for tokens
- `refreshSalesloftToken()` - Refresh expired access tokens

### Token Refresh Service

File: `src/server/services/token-refresh.ts`

Salesloft token refresh is handled automatically by the background refresh service:
- Checks tokens expiring within 5 minutes
- Calls `refreshSalesloftToken()` to get new access token
- Updates encrypted credentials in database

### Token Validation

File: `src/server/services/integration-validation.ts`

- Function: `validateSalesloftToken()`
- Endpoint: `GET https://api.salesloft.com/v2/me`
- Validates access token is active and has required permissions

## User Mapping Strategy

### BDR-to-Salesloft User Mapping

Salesloft users must be mapped to BDR accounts for data attribution:

1. **Metadata Storage**: Store Salesloft user ID in `user.metadata`:
   ```json
   {
     "salesloft_user_id": "123456"
   }
   ```

2. **Mapping Methods**:
   - **Manual Entry**: BDM enters Salesloft user ID during setup
   - **Email Lookup**: Automatically match by email address
   - **Admin Interface**: Bulk import via CSV

3. **API Lookup**: Call Salesloft API to find user by email:
   ```typescript
   GET /v2/people?email={email}
   ```

## Onboarding Integration

### For Team Managers (BDMs)

1. Navigate to onboarding/integrations page
2. Click "Connect Salesloft" button
3. Complete OAuth authorization flow
4. System creates company-level integration
5. All BDRs in team now have Salesloft access

### For BDRs

1. Manager must connect Salesloft first
2. BDRs link their Salesloft user ID (if needed)
3. Call data syncs automatically via Python backend
4. BDRs see their Salesloft call data in dashboard

## API Integration Examples

### Fetching Call Data

```typescript
// Get recent calls for a BDR
const response = await fetch(
  `https://api.salesloft.com/v2/activities/calls?user_id=${salesloftUserId}`,
  {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }
);
```

### Syncing Activities

```typescript
// Sync activities within date range
const response = await fetch(
  `https://api.salesloft.com/v2/activities/calls?updated_at[gte]=${startDate}`,
  {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }
);
```

## Error Handling

### Common Error Scenarios

1. **Token Expired**: Auto-refresh service handles this automatically
2. **No Refresh Token**: User must re-authorize OAuth
3. **Invalid Scope**: Check OAuth app has required scopes
4. **Network Error**: Retry with exponential backoff

### Error Logging

All errors are logged with context:
- User ID
- Team ID
- Error message
- Stack trace

## Security Considerations

### Token Encryption

- Access tokens encrypted at rest using Fernet (symmetric encryption)
- Refresh tokens never exposed to client
- Tokens only accessible to server-side services

### Access Control

- Only team managers can initiate OAuth
- Company-level credentials shared via secure database queries
- BDRs cannot modify or revoke company-level integration

### Rate Limiting

Salesloft API has rate limits:
- 10,000 requests per hour (by default)
- Implement request throttling in Python backend
- Cache frequently accessed data

## Testing

### Unit Tests

Test OAuth flow components:
- Token exchange
- Token refresh
- Token validation
- Error handling

### Integration Tests

Test end-to-end flow:
1. Manager initiates OAuth
2. Complete authorization
3. Store encrypted credentials
4. Validate token is active
5. Refresh token before expiration

## Troubleshooting

### Token Refresh Failing

1. Check environment variables are set correctly
2. Verify client ID and secret are valid
3. Check OAuth app redirect URI matches exactly
4. Review logs for specific error messages

### Data Not Syncing

1. Verify Salesloft integration is active (check `status: "active"`)
2. Check Python backend is running
3. Review error logs in Python backend
4. Confirm BDR has Salesloft user ID mapped in metadata

### Onboarding Stuck

1. Ensure manager has connected Salesloft
2. Check required integrations includes Salesloft
3. Verify team ID is set correctly
4. Review onboarding progress query logs

## Related Files

- `src/lib/oauth/providers/salesloft.ts` - OAuth handler
- `src/lib/oauth/providers/initiation.ts` - OAuth initiation
- `src/lib/oauth/oauth-utils.ts` - Token exchange/refresh
- `src/server/services/token-refresh.ts` - Auto-refresh service
- `src/server/services/integration-validation.ts` - Token validation
- `src/server/api/routers/onboarding.ts` - Onboarding API
- `src/app/(protected)/onboarding/integrations/onboarding-integrations-page.tsx` - UI

## References

- [Salesloft API Documentation](https://developers.salesloft.com/)
- [OAuth 2.0 Specification](https://oauth.net/2/)
- [CertainAI Backend Architecture](./BACKEND_ARCHITECTURE.md)

