# Scripts Directory

This directory contains utility scripts for database management, admin operations, and testing.

## Available Scripts

### 1. seed-dummy-data.ts

**Purpose:** Seeds the database with realistic dummy data for backend integration testing.

**Usage:**
```bash
pnpm db:seed
```

**What it creates:**
- 1 Test Sales Team
- Up to 3 existing users added as BDR team members (no new users created)
- 15 Meetings (various types and statuses)
- 20 Calls (mix of dispositions and outcomes)
- 25 Email conversations with messages
- 12 Email insights

**Configuration:**
- Uses `DATABASE_URL` from environment
- BDM (Manager) ID: `ecfdab99-80b1-46a4-ab4b-ac65a4e9c2d7`
- Data spans last 30 days + next 7 days for meetings

**Features:**
- Idempotent (uses `onConflictDoNothing()`)
- Respects foreign key constraints
- Generates realistic timestamps
- Properly formats JSON fields

**Related:**
- Issue: MV2-311
- Documentation: `docs/BACKEND_INTEGRATION_TESTING.md`
- Test Page: `src/app/test/backend-integration/page.tsx`

### 2. create-admin.ts

**Purpose:** Creates an admin user for the application.

**Usage:**
```bash
# Development
pnpm create:admin

# Production
pnpm create:admin:prod
```

## Running Scripts

All scripts support the `with-env` wrapper to load environment variables:

```bash
# Development
pnpm with-env tsx scripts/<script-name>.ts

# Or use the predefined npm scripts
pnpm db:seed
pnpm create:admin
```

## Environment Requirements

Scripts require the following environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - Environment (development/production)
- `BETTER_AUTH_SECRET` - Auth secret (for admin creation)
- `BETTER_AUTH_URL` - Auth URL (for admin creation)

## Development Workflow

### Setting Up Test Data

1. **Ensure database is clean:**
   ```bash
   pnpm db:push
   ```

2. **Create admin user (if needed):**
   ```bash
   pnpm create:admin
   ```

3. **Seed dummy data:**
   ```bash
   pnpm db:seed
   ```

4. **Access test page:**
   ```
   http://localhost:3000/test/backend-integration
   ```

### Resetting Data

To reset and reseed:

```bash
# Drop all tables and recreate schema
pnpm db:drop
pnpm db:push

# Seed fresh data
pnpm db:seed
```

## Adding New Scripts

When adding new scripts:

1. Create the TypeScript file in this directory
2. Add appropriate npm script to `package.json`
3. Document the script in this README
4. Include error handling and logging
5. Use environment variables for configuration
6. Make scripts idempotent when possible

## Best Practices

- ✅ Use `pnpm with-env` for environment variable loading
- ✅ Include clear console logging
- ✅ Handle errors gracefully
- ✅ Use TypeScript for type safety
- ✅ Document configuration options
- ✅ Make scripts idempotent where possible
- ✅ Close database connections properly

## Troubleshooting

### Script fails to connect to database

Check your `DATABASE_URL` environment variable:
```bash
echo $DATABASE_URL
```

### Permission denied errors

Ensure the database user has necessary permissions:
- CREATE, INSERT, UPDATE, DELETE on tables
- CONNECT on database

### Seed script hangs

Check for:
- Open database connections
- Network issues
- Foreign key constraint violations

### TypeScript errors

Ensure dependencies are installed:
```bash
pnpm install
```

## Related Documentation

- [Backend Integration Testing](../docs/BACKEND_INTEGRATION_TESTING.md)
- [Database Schema](../src/server/db/schema.ts)
- [Environment Setup](../docs/ENVIRONMENT_SETUP.md) (if exists)

---

For questions or issues, refer to the project documentation or contact the development team.

