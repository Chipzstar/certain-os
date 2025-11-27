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

# Seed only teams (without team members)
pnpm db:seed -- --tables=teams

# Seed only team members (requires existing team)
pnpm db:seed -- --tables=teamMembers

# Seed teams and team members separately
pnpm db:seed -- --tables=teams,teamMembers
```

#### Force Re-seed (Delete Existing Data)
```bash
# Force re-seed all tables
pnpm db:seed -- --force

# Force re-seed specific tables
pnpm db:seed -- --tables=calls,callInsights --force
```

#### Custom BDM ID and Team Size
```bash
# Use custom BDM ID
pnpm db:seed -- --bdm-id=abc123xyz

# Set team size to 3 members
pnpm db:seed -- --team-size=3

# Use custom BDM ID and team size
pnpm db:seed -- --bdm-id=abc123xyz --team-size=5

# Combine with other options
pnpm db:seed -- --bdm-id=abc123xyz --team-size=3 --force --tables=teams,accounts
```

### Available Tables

- `teams` - Test team creation
- `teamMembers` - BDR team members (adds users to team)
- `teamInvites` - Team invitation records
- `meetings` - Calendar meetings
- `calls` - Phone calls
- `callInsights` - AI-generated call insights
- `emails` - Email conversations and messages
- `emailInsights` - AI-generated email insights

### Command Line Arguments

- `--tables=<comma-separated-list>` - Specify which tables to seed
- `--force` - Force re-seed by deleting existing data first
- `--bdm-id=<id>` - Use a custom BDM (Business Development Manager) user ID (defaults to hardcoded value)
- `--team-size=<number>` - Set the number of BDR team members to add (defaults to 6)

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

# Seed with custom BDM ID and smaller team size
pnpm db:seed -- --bdm-id=your-user-id --team-size=3

# Create team with specific size and force re-seed
pnpm db:seed -- --team-size=4 --force --tables=teams
```

### Configuration

#### BDM ID

You can specify the BDM (Business Development Manager) user ID in two ways:

1. **Via command line argument** (recommended):
   ```bash
   pnpm db:seed -- --bdm-id=your-user-id
   ```

2. **Edit the default value** in `seed-dummy-data.ts`:
   ```typescript
   const DEFAULT_BDM_ID = "your-admin-user-id-here";
   ```

#### Team Size

Control how many BDR team members are added to the team:

- **Default**: 6 members
- **Via command line**: `--team-size=<number>`
- The team size limit applies whether using existing team members or adding new ones
- Must be a positive integer (1 or greater)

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
