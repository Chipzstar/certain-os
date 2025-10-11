# Authentication Setup Guide

This application uses [Better Auth](https://www.better-auth.com) for authentication with admin-only user creation.

## Features

- ✅ Email/Password authentication
- ✅ Password-protected dashboard
- ✅ Admin plugin for user management
- ✅ No public signup (security by default)
- ✅ Session-based authentication
- ✅ Middleware protection for all routes

## Environment Variables

Make sure these are set in your `.env` file:

```env
# Database
DATABASE_URL="postgresql://..."

# Better Auth
BETTER_AUTH_URL="http://localhost:3000"  # Your app URL
BETTER_AUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32

# Optional: For client-side auth
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"
```

## Database Setup

The auth tables are automatically created when you run:

```bash
pnpm db:push
```

Tables created:
- `certain-os_user` - User accounts
- `certain-os_session` - Active sessions
- `certain-os_account` - Authentication credentials
- `certain-os_verification` - Email verification tokens

## Creating the First Admin User

Since public signup is disabled, you need to create the first admin user manually.

### Option 1: Using the Script (Recommended)

```bash
pnpm tsx scripts/create-admin.ts
```

Follow the prompts to enter:
- Full Name
- Email
- Password (minimum 8 characters)

### Option 2: Using Database Client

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

## User Roles

- **Admin**: Can create and manage users, access all features
- **User**: Can access dashboard and features (default role)

## Usage

### Sign In

Navigate to `/sign-in` to access the login page. All other routes are protected and will redirect to sign in if not authenticated.

### Creating Users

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

1. **No Public Signup**: Users can only be created by admins
2. **Session-based Auth**: Secure cookie-based sessions
3. **Middleware Protection**: All routes require authentication
4. **Role-based Access**: Admin pages are restricted to admin users
5. **Password Requirements**: Minimum 8 characters enforced
6. **Password Hashing**: Bcrypt hashing (10 rounds) for secure password storage, fully compatible with Better Auth

## API Routes

Better Auth creates the following API routes automatically:

- `POST /api/auth/sign-in/email` - Sign in with email/password
- `POST /api/auth/sign-out` - Sign out
- `GET /api/auth/get-session` - Get current session
- `POST /api/auth/admin/create-user` - Create user (admin only)
- And more... (see [Better Auth docs](https://www.better-auth.com))

## Troubleshooting

### Can't Sign In

1. Check that your database tables are created: `pnpm db:push`
2. Verify your environment variables are set correctly
3. Make sure you've created at least one user
4. Check the browser console for errors

### "Access Denied" on Admin Pages

1. Ensure your user has `role: 'admin'` in the database
2. Sign out and sign back in to refresh your session
3. Check the database to verify the role is set correctly

### Session Not Persisting

1. Check that `BETTER_AUTH_SECRET` is set
2. Verify cookies are enabled in your browser
3. Check that `BETTER_AUTH_URL` matches your app URL

## Development

When developing locally:

```bash
# Start the dev server
pnpm dev

# Create admin user
pnpm tsx scripts/create-admin.ts

# View database
pnpm db:studio
```

## Production

For production deployments:

1. Set environment variables in your hosting platform
2. Ensure `BETTER_AUTH_URL` points to your production URL
3. Use a strong, randomly generated `BETTER_AUTH_SECRET`
4. Consider adding additional security measures like rate limiting

## Learn More

- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Better Auth Next.js Integration](https://www.better-auth.com/docs/integrations/next)
- [Better Auth Admin Plugin](https://www.better-auth.com/docs/plugins/admin)
