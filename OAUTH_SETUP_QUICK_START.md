# OAuth Setup Quick Start

## Prerequisites

- Google Cloud Console access
- Node.js and pnpm installed
- Database access

## Step-by-Step Setup

### 1. Generate Encryption Key

```bash
cd certain-os
pnpm tsx scripts/generate-encryption-key.ts
```

Copy the generated key - you'll need it for both Next.js and Python.

### 2. Set Up Google OAuth

#### In Google Cloud Console:

1. Go to https://console.cloud.google.com
2. Select your project
3. Navigate to **APIs & Services** > **Library**
4. Enable these APIs:
   - Gmail API
   - Google Calendar API
5. Navigate to **APIs & Services** > **OAuth consent screen**
   - User Type: **External**
   - App name: **CertainAI**
   - Support email: your email
   - Add scopes:
     - `.../auth/gmail.readonly`
     - `.../auth/calendar.readonly`
     - `.../auth/userinfo.email`
   - Add test users (your email addresses)
   - Save
6. Navigate to **APIs & Services** > **Credentials**
7. Click **Create Credentials** > **OAuth client ID**
   - Application type: **Web application**
   - Name: **CertainAI Web**
   - Authorized redirect URIs:
     - `http://localhost:3000/api/oauth/gmail/callback`
     - `http://localhost:3000/api/oauth/calendar/callback`
     - `https://your-production-domain.com/api/oauth/gmail/callback`
     - `https://your-production-domain.com/api/oauth/calendar/callback`
   - Click **Create**
8. Copy the **Client ID** and **Client secret**

### 3. Configure Environment Variables

Create or update `.env` file:

```env
# Existing variables...

# Google OAuth (add these)
GOOGLE_OAUTH_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_OAUTH_CLIENT_SECRET=your-client-secret-here

# OAuth Encryption (MUST match Python backend)
OAUTH_ENCRYPTION_KEY=your-generated-fernet-key-here
```

### 4. Update Python Backend

Add the same encryption key to Python's environment:

```bash
# In certain-ai-v2 directory
echo "OAUTH_ENCRYPTION_KEY=your-generated-fernet-key-here" >> .env
```

### 5. Test Locally

```bash
# Start Next.js dev server
cd certain-os
pnpm dev

# Open browser
open http://localhost:3000/onboarding/integrations

# Click "Connect Gmail" or "Connect Google Calendar"
# You should be redirected to Google OAuth consent screen
# After authorizing, you should be redirected back with success message
```

### 6. Verify Token Storage

Check your database:

```sql
SELECT 
  id, 
  "userId", 
  provider, 
  status,
  "tokenExpiresAt",
  "lastRefreshed"
FROM "certain-os_integration_credential"
WHERE provider IN ('gmail', 'calendar');
```

You should see two rows (one for gmail, one for calendar) with encrypted tokens.

### 7. Set Up Token Refresh Cron (Production)

#### Option A: Vercel Cron

Create `vercel.json`:

```json
{
  "crons": [{
    "path": "/api/cron/refresh-tokens",
    "schedule": "*/15 * * * *"
  }]
}
```

Add `X-API-Key` header in the route configuration.

#### Option B: Google Cloud Scheduler

```bash
gcloud scheduler jobs create http oauth-token-refresh \
  --schedule="*/15 * * * *" \
  --uri="https://your-domain.com/api/cron/refresh-tokens" \
  --http-method=POST \
  --headers="X-API-Key=your-api-key"
```

#### Option C: GitHub Actions

Create `.github/workflows/token-refresh.yml`:

```yaml
name: Refresh OAuth Tokens
on:
  schedule:
    - cron: '*/15 * * * *'
jobs:
  refresh:
    runs-on: ubuntu-latest
    steps:
      - name: Call refresh endpoint
        run: |
          curl -X POST https://your-domain.com/api/cron/refresh-tokens \
            -H "X-API-Key: ${{ secrets.PYTHON_BACKEND_API_KEY }}"
```

## Troubleshooting

### "No refresh token received from Google"

**Cause**: User previously authorized the app.

**Solution**: 
1. Revoke access at https://myaccount.google.com/permissions
2. Try connecting again
3. Or use `prompt=consent` (already configured)

### "Invalid state" error

**Cause**: State parameter expired or tampered.

**Solution**: Refresh the page and try again.

### Tokens not refreshing

**Causes**:
1. Cron job not set up
2. Wrong API key
3. No refresh token in database

**Solutions**:
1. Set up cron as described above
2. Check PYTHON_BACKEND_API_KEY environment variable
3. Reconnect to get refresh token

### Python can't decrypt tokens

**Cause**: Different encryption keys.

**Solution**: Ensure `OAUTH_ENCRYPTION_KEY` is **identical** in both Next.js and Python.

## Testing Encryption Compatibility

### In TypeScript:

```typescript
import { encryptToken } from "~/server/crypto";

const token = "test-access-token-123";
const encrypted = encryptToken(token);
console.log("Encrypted:", encrypted);
```

### In Python:

```python
from cryptography.fernet import Fernet
import os

encryption_key = os.getenv("OAUTH_ENCRYPTION_KEY")
cipher = Fernet(encryption_key.encode())

# Use the encrypted value from TypeScript
encrypted = "gAAAABl..."  # Copy from TypeScript output
decrypted = cipher.decrypt(encrypted.encode()).decode()
print(f"Decrypted: {decrypted}")
# Should output: test-access-token-123
```

## Production Checklist

- [ ] Generated encryption key
- [ ] Set up Google OAuth credentials
- [ ] Added production redirect URI to Google Cloud Console
- [ ] Added environment variables to Doppler/Secret Manager
- [ ] Verified encryption key matches in Python
- [ ] Set up cron job for token refresh
- [ ] Tested OAuth flow end-to-end
- [ ] Verified tokens are encrypted in database
- [ ] Tested token refresh manually
- [ ] Verified Python can decrypt tokens
- [ ] Published OAuth consent screen (if needed for external users)

## Need Help?

- **OAuth flow issues**: Check `/docs/OAUTH_IMPLEMENTATION.md`
- **Encryption issues**: Check Linear issue MV2-308
- **General questions**: Check `/docs/OAUTH_PHASE_1_2_SUMMARY.md`


