# Seed Data Scripts

This directory contains scripts for seeding the database with test data.

## seed-dummy-data.ts

Creates realistic dummy data for backend integration testing.

### What it Seeds

- **Teams**: Test team with BDM as manager
- **Team Members**: Existing users added as BDRs
- **Meetings**: 15 meetings (discovery, demo, follow-up, check-in)
- **Calls**: 20 calls with various dispositions and outcomes
- **Call Insights**: 15 AI-generated insights for calls
- **Email Conversations**: 25 email threads with messages
- **Email Insights**: 12 AI-generated insights for emails

### Usage

#### Seed All Tables (Default)
```bash
pnpm db:seed
```

#### Seed Specific Tables
```bash
# Seed only calls and call insights
pnpm db:seed -- --tables=calls,callInsights

# Seed only meetings
pnpm db:seed -- --tables=meetings

# Seed emails and email insights
pnpm db:seed -- --tables=emails,emailInsights
```

#### Force Re-seed (Delete Existing Data)
```bash
# Force re-seed all tables
pnpm db:seed -- --force

# Force re-seed specific tables
pnpm db:seed -- --tables=calls,callInsights --force
```

### Available Tables

- `teams` - Test team and team members
- `meetings` - Calendar meetings
- `calls` - Phone calls
- `callInsights` - AI-generated call insights
- `emails` - Email conversations and messages
- `emailInsights` - AI-generated email insights

### Command Line Arguments

- `--tables=<comma-separated-list>` - Specify which tables to seed
- `--force` - Force re-seed by deleting existing data first

### Idempotent Seeding

By default, the script is idempotent:
- If data already exists, it will skip seeding that table
- Use `--force` to delete and re-seed existing data
- Dependencies are handled automatically (e.g., call insights require calls)

### Examples

```bash
# First time seeding - create all data
pnpm db:seed

# Run again - will skip all tables (data already exists)
pnpm db:seed

# Add call insights to existing calls
pnpm db:seed -- --tables=callInsights

# Re-seed calls and their insights (delete and recreate)
pnpm db:seed -- --tables=calls,callInsights --force

# Fresh start - delete and re-seed everything
pnpm db:seed -- --force
```

### Configuration

Update the `BDM_ID` constant in `seed-dummy-data.ts` to match your admin user ID:

```typescript
const BDM_ID = "your-admin-user-id-here";
```

### Production

To seed production data (use with caution):

```bash
pnpm db:seed:prod
```

**⚠️ Warning**: This will seed test data to your production database. Use only in development/staging environments.

## create-admin.ts

Creates an admin user for first-time setup.

### Usage

```bash
pnpm create:admin

# For production
pnpm create:admin:prod
```

The script will prompt you for:
- Email address
- Full name
- Password

The admin user will be created with full access to the system.
