# Authentication Setup Guide

This application uses [Better Auth](https://www.better-auth.com) for authentication with admin-only user creation.

## Overview

Better Auth has been successfully integrated into certain-os with password protection, admin-only user creation, and enterprise SSO support. All routes are protected by default, and only admins can create new users through the admin panel. The system now supports Google Workspace SSO for enterprise authentication.

## Features

- ✅ Email/Password authentication
- ✅ Google Workspace SSO integration (OIDC)
- ✅ Enterprise SSO with automatic user provisioning
- ✅ Password-protected dashboard
- ✅ Admin plugin for user management
- ✅ No public signup (security by default)
- ✅ Session-based authentication
- ✅ Middleware protection for all routes
- ✅ Role-based access control (admin vs user)
- ✅ Client-side and server-side role checks
- ✅ Domain-based access control

## What's Been Implemented

### 1. Core Authentication
- ✅ Better Auth server instance with Drizzle adapter (`src/lib/auth.ts`)
- ✅ Better Auth client with admin and SSO plugins (`src/lib/auth-client.ts`)
- ✅ Next.js API route handler (`src/app/api/auth/[...all]/route.ts`)
- ✅ Database schema with auth tables (user, session, account, verification, ssoProvider)
- ✅ SSO plugin configuration for enterprise authentication
- ✅ User provisioning and organization support

### 2. UI Components
- ✅ Sign-in page with email/password form (`src/app/sign-in/page.tsx`)
- ✅ Google Workspace SSO sign-in button with proper styling
- ✅ User menu dropdown with sign-out functionality (`src/components/user-menu.tsx`)
- ✅ Updated sidebar with user profile and admin navigation (`src/components/app-sidebar.tsx`)
- ✅ Admin user management page (`src/app/admin/users/page.tsx`)

### 3. Security Features
- ✅ Middleware protecting all routes except sign-in (`src/middleware.ts`)
- ✅ Admin plugin enabled for user management
- ✅ No public signup - admins must create users
- ✅ Session-based authentication with secure cookies
- ✅ Password hashing with bcrypt (10 rounds)

### 4. Database Setup
- ✅ Auth tables created and migrated
- ✅ SSO provider table for enterprise authentication
- ✅ Tables prefixed with `certain-os_`
- ✅ User roles (admin/user) supported

### 5. Developer Tools
- ✅ Admin creation script (`scripts/create-admin.ts`)
- ✅ Google SSO provider registration script (`scripts/register-google-sso.ts`)
- ✅ NPM scripts: `pnpm create:admin`, `pnpm register:google-sso`

## Quick Start

### Step 1: Environment Variables

Make sure these are set in your `.env` file:

```env
# Database
DATABASE_URL="postgresql://..."

# Better Auth
BETTER_AUTH_URL="http://localhost:3000"  # Your app URL
BETTER_AUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32

# Google OAuth (for SSO)
GOOGLE_OAUTH_CLIENT_ID="your-google-client-id"
GOOGLE_OAUTH_CLIENT_SECRET="your-google-client-secret"
GOOGLE_WORKSPACE_DOMAIN="your-company.com"

# Optional: For client-side auth
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"
```

### Step 2: Push Database Schema

```bash
pnpm db:push
```

This creates the following tables:
- `certain-os_user` - User accounts
- `certain-os_session` - Active sessions
- `certain-os_account` - Authentication credentials
- `certain-os_verification` - Email verification tokens
- `certain-os_sso_provider` - SSO provider configurations

### Step 3: Create First Admin User

Since public signup is disabled, you need to create the first admin user manually.

#### Option A: Using the Script (Recommended)

```bash
pnpm create:admin
```

Follow the prompts to enter:
- Full Name
- Email
- Password (minimum 8 characters)

#### Option B: Using Database Client

You can also create an admin user directly in your database:

```sql
-- 1. Insert user
INSERT INTO "certain-os_user" (id, name, email, "emailVerified", role, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'Admin User',
  '[email protected]',
  true,
  'admin',
  NOW(),
  NOW()
);

-- 2. Insert account with password (you'll need to hash the password using bcrypt)
-- Note: Better Auth uses bcrypt for password hashing with 10 rounds by default
-- You can generate a bcrypt hash using: node -e "require('bcrypt').hash('your-password', 10).then(console.log)"
INSERT INTO "certain-os_account" (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  '[email protected]',
  'credential',
  (SELECT id FROM "certain-os_user" WHERE email = '[email protected]'),
  'your-bcrypt-hashed-password',
  NOW(),
  NOW()
);
```

### Step 4: Set Up Google OAuth (Optional - for SSO)

To enable Google Workspace SSO, you need to set up a Google OAuth application:

#### 4.1 Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API

#### 4.2 Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type (unless you have Google Workspace)
3. Fill in the required fields:
   - App name: "CertainOS"
   - User support email: your email
   - Developer contact: your email
4. Add scopes: `openid`, `email`, `profile`
5. Add test users (for development)

#### 4.3 Create OAuth 2.0 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client IDs**
3. Choose **Web application**
4. Set authorized redirect URIs:
   - `http://localhost:3000/api/auth/sso/callback/google-workspace` (development)
   - `https://yourdomain.com/api/auth/sso/callback/google-workspace` (production)
5. Copy the Client ID and Client Secret to your `.env` file

#### 4.4 Register Google SSO Provider
After setting up Google Cloud Console, register the SSO provider:

```bash
pnpm register:google-sso
```

This script will:
- Register Google Workspace as an OIDC provider
- Configure the necessary OIDC endpoints and scopes
- Set up user attribute mapping
- Enable automatic user provisioning

#### 4.5 Configure Google Workspace (Enterprise)
For enterprise SSO with domain restrictions:
1. In Google Admin Console, go to **Security** → **API Controls**
2. Configure OAuth consent screen for your domain
3. Set up domain-wide delegation if needed
4. Configure user provisioning policies

### Step 5: Start the App

```bash
pnpm dev
```

### Step 6: Sign In

Navigate to `http://localhost:3000` and you'll be redirected to the sign-in page. You can now:
- Sign in with email/password (existing users)
- Sign in with Google (new and existing users)

## User Roles

- **Admin**: Can create and manage users, access all features including the admin panel
- **User**: Can access dashboard and features (default role)

## Usage

### Sign In

Navigate to `/sign-in` to access the login page. All other routes are protected and will redirect to sign in if not authenticated.

**Available sign-in methods:**
- **Email/Password**: Traditional authentication for existing users
- **Google Workspace SSO**: Enterprise single sign-on with automatic user provisioning

### Creating Users (Admin Only)

1. Sign in as an admin
2. Go to **Admin** → **User Management** in the sidebar
3. Fill in the user details:
   - Full Name
   - Email
   - Password (min 8 characters)
   - Role (User or Admin)
4. Click **Create User**

### Managing Users

The admin can:
- Create new users with any role
- Set initial passwords for users
- Grant admin privileges to other users

### Signing Out

Click on your profile in the sidebar footer and select **Sign Out**.

## Security Features

1. **No Public Signup**: Users can only be created by admins through the admin panel
2. **Session-based Auth**: Secure cookie-based sessions with configurable expiry
3. **Middleware Protection**: All routes except `/sign-in` require authentication
4. **Role-based Access**: Admin pages are restricted to admin users with both client-side and server-side checks
5. **Password Requirements**: Minimum 8 characters enforced
6. **Password Hashing**: Bcrypt hashing (10 rounds) for secure password storage, fully compatible with Better Auth
7. **Enterprise SSO**: OIDC-based authentication with Google Workspace integration
8. **Automatic User Provisioning**: Users are automatically created and managed through SSO
9. **Domain Restrictions**: Can be configured to only allow users from specific domains
10. **Organization Support**: Ready for multi-tenant organization management

## API Routes

Better Auth creates the following API routes automatically:

- `POST /api/auth/sign-in/email` - Sign in with email/password
- `POST /api/auth/sign-in/sso` - Sign in with SSO providers
- `POST /api/auth/sign-out` - Sign out
- `GET /api/auth/get-session` - Get current session
- `POST /api/auth/admin/create-user` - Create user (admin only)
- `POST /api/auth/sso/register` - Register SSO provider (admin only)
- `GET /api/auth/sso/callback/{providerId}` - SSO provider callback
- `GET /api/auth/sso/saml2/sp/metadata` - SAML SP metadata
- And more... (see [Better Auth docs](https://www.better-auth.com))

## Key Files

### New Files Created
- `src/lib/auth.ts` - Better Auth server configuration with SSO plugin
- `src/lib/auth-client.ts` - Better Auth client configuration with SSO client
- `src/app/api/auth/[...all]/route.ts` - API routes handler
- `src/app/sign-in/page.tsx` - Sign-in page with SSO support
- `src/app/sign-in/layout.tsx` - Sign-in layout
- `src/app/admin/users/page.tsx` - User management page
- `src/components/user-menu.tsx` - User dropdown menu
- `src/middleware.ts` - Route protection middleware
- `scripts/create-admin.ts` - Admin creation script
- `scripts/register-google-sso.ts` - Google SSO provider registration script

### Modified Files
- `src/server/db/schema.ts` - Added auth tables including SSO provider table
- `src/components/app-sidebar.tsx` - Added user menu and admin navigation
- `src/env.js` - Added NEXT_PUBLIC_BETTER_AUTH_URL
- `package.json` - Added create:admin and register:google-sso scripts

## Customization

### Change Cookie Prefix

In `src/middleware.ts`, update the `cookiePrefix`:

```typescript
const sessionCookie = getSessionCookie(request, {
  cookiePrefix: "your-prefix",
});
```

### Add More User Fields

Update `src/server/db/schema.ts` and run `pnpm db:push`.

### Customize Sign-in Page

Edit `src/app/sign-in/page.tsx` to match your branding.

## Troubleshooting

### Can't Sign In

1. Check that your database tables are created: `pnpm db:push`
2. Verify your environment variables are set correctly
3. Make sure you've created at least one user: `pnpm create:admin`
4. Check the browser console for errors

### "Access Denied" on Admin Pages

1. Ensure your user has `role: 'admin'` in the database
2. Sign out and sign back in to refresh your session
3. Check the database to verify the role is set correctly:
   ```sql
   SELECT id, name, email, role FROM "certain-os_user";
   ```

### Session Not Persisting

1. Check that `BETTER_AUTH_SECRET` is set
2. Verify cookies are enabled in your browser
3. Check that `BETTER_AUTH_URL` matches your app URL
4. Clear browser cookies and try again

### Database Connection Issues

1. Verify `DATABASE_URL` is correct in `.env`
2. Ensure PostgreSQL is running
3. Check that you can connect to the database: `pnpm db:studio`

### Google SSO Issues

1. **"Invalid client" error**: Check that `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` are correct
2. **"Redirect URI mismatch"**: Ensure the redirect URI in Google Cloud Console matches your app URL + `/api/auth/sso/callback/google-workspace`
3. **"Access blocked"**: Check OAuth consent screen configuration and add your domain to authorized domains
4. **"Provider not found"**: Run `pnpm register:google-sso` to register the Google Workspace SSO provider
5. **"User not found"**: SSO creates users automatically. Check if the user was created in the database
6. **Domain restrictions not working**: Verify Google Workspace domain configuration and user email domain
7. **"SSO provider not registered"**: Make sure you've run the registration script and the provider exists in the database

## Development

When developing locally:

```bash
# Start the dev server
pnpm dev

# Create admin user
pnpm create:admin

# Register Google SSO provider
pnpm register:google-sso

# View database
pnpm db:studio

# Push schema changes
pnpm db:push
```

## Production

For production deployments:

1. Set environment variables in your hosting platform (Vercel, Railway, etc.)
2. Ensure `BETTER_AUTH_URL` points to your production URL (e.g., `https://yourdomain.com`)
3. Use a strong, randomly generated `BETTER_AUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```
4. Consider adding additional security measures:
   - Rate limiting for auth endpoints
   - IP allowlisting for admin pages
   - Multi-factor authentication (see Better Auth plugins)
   - Session timeout configuration

## Learn More

- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Better Auth Next.js Integration](https://www.better-auth.com/docs/integrations/next)
- [Better Auth Admin Plugin](https://www.better-auth.com/docs/plugins/admin)
- [Better Auth SSO Plugin](https://www.better-auth.com/docs/plugins/sso)
- [Better Auth Drizzle Adapter](https://www.better-auth.com/docs/adapters/drizzle)

## Support

If you encounter any issues not covered in this guide:

1. Check the [Better Auth GitHub Issues](https://github.com/better-auth/better-auth/issues)
2. Review the browser console and server logs for error messages
3. Verify all environment variables are correctly set
4. Ensure your database schema is up to date

---

🎉 Your dashboard is now password-protected with admin-only user creation!
