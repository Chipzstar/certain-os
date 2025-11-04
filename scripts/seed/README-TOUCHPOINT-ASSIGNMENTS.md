# Touchpoint Assignment Seeding

This seed script assigns accounts and prospects to existing touchpoints (calls, meetings, and email conversations) and creates touchpoint mappings for email/domain-based lookups.

## Features

- **Realistic Clustering**: Some accounts have multiple prospects, some prospects have multiple touchpoints
- **Hot Prospects**: 20% of prospects receive 60% of touchpoints (simulating high-engagement leads)
- **Account-Prospect Relationships**: Maintains existing relationships and creates new ones based on email domains
- **Touchpoint Mappings**: Automatically creates email and domain mappings for intelligent matching
- **Smart Distribution**: Ensures natural engagement patterns across your CRM data

## Prerequisites

Make sure you have:
- Existing accounts in the `certain-os_account_entity` table
- Existing prospects in the `certain-os_prospect` table
- Existing touchpoints (calls, meetings, or email conversations)

## Usage

### Local Development

```bash
# Run the seed script
pnpm db:seed:touchpoints

# Run with force mode (clears and re-assigns)
pnpm db:seed:touchpoints --force
```

### Production

```bash
# Run on production database
pnpm db:seed:touchpoints:prod

# Run with force mode
pnpm db:seed:touchpoints:prod --force
```

### Direct Execution

```bash
# Using tsx directly
pnpm tsx scripts/seed-touchpoint-assignments-runner.ts

# With force mode
pnpm tsx scripts/seed-touchpoint-assignments-runner.ts --force
```

## What It Does

### 1. Data Fetching
Fetches all existing:
- Accounts
- Prospects
- Calls
- Meetings
- Email conversations

### 2. Prospect Clustering (70% clustered)
- Groups prospects by account
- Uses existing `accountId` relationships when available
- Distributes unassigned prospects across accounts
- Creates realistic multi-prospect accounts

### 3. Touchpoint Assignment (60% clustering factor)
- Identifies "hot" prospects (20% of total)
- Assigns 60% of touchpoints to hot prospects (multiple touchpoints per prospect)
- Distributes remaining touchpoints randomly
- Links touchpoints to their account through prospect relationships

### 4. Touchpoint Mapping Creation
Creates two types of mappings:
- **Email Mappings**: Direct prospect email → account/prospect mapping
- **Domain Mappings**: Email domain → account mapping (for company-level matching)

Both use:
- `source: "auto"` (to distinguish from manual mappings)
- Confidence scores (0.95 for emails, 0.85 for domains)

## Output Statistics

After running, you'll see:
- Total counts for calls, meetings, and emails
- Percentage assigned with accounts and prospects
- Account engagement metrics (avg touchpoints per account)
- Prospect engagement metrics (avg touchpoints per prospect)
- Touchpoint mapping counts (emails and domains)

## Example Output

```
============================================================
TOUCHPOINT ASSIGNMENT SEED
============================================================

📥 Fetching data from database...
  - Accounts: 47
  - Prospects: 568
  - Calls: 66
  - Meetings: 79
  - Email conversations: 90
  - Total touchpoints: 235

🔗 Creating prospect-account clusters...
  - Clustered accounts: 45
  - Prospects in clusters: 398
  - Standalone prospects: 170

🎯 Assigning touchpoints...
  - Assigned 66 calls
  - Assigned 79 meetings
  - Assigned 90 email conversations

💾 Updating database...
  ✓ Updated 66 calls
  ✓ Updated 79 meetings
  ✓ Updated 90 email conversations

🗺️  Creating touchpoint mappings...
  ✓ Created 235 email mappings
  ✓ Created 42 domain mappings

============================================================
ASSIGNMENT STATISTICS
============================================================

Calls: 66 total
  - With account: 66 (100%)
  - With prospect: 66 (100%)

Meetings: 79 total
  - With account: 79 (100%)
  - With prospect: 79 (100%)

Email Conversations: 90 total
  - With account: 90 (100%)
  - With prospect: 90 (100%)

Account Engagement:
  - Accounts with touchpoints: 45
  - Avg touchpoints per account: 5.2
  - Max touchpoints for one account: 15

Prospect Engagement:
  - Prospects with touchpoints: 114
  - Avg touchpoints per prospect: 2.1
  - Max touchpoints for one prospect: 8

Touchpoint Mappings: 277 total
  - Email mappings: 235
  - Domain mappings: 42

============================================================
```

## Integration with Touchpoint Mapping

The created mappings are used by the system to automatically identify accounts and prospects based on:

1. **Email addresses** in incoming communications
2. **Domains** for company-wide matching
3. **Confidence scores** to prioritize matches

See the [@touchpoint-account-mapping.plan.md](../../../misc/touchpoint-account-mapping.plan.md) for more details on how the touchpoint mapping system works.

## Force Mode

Use `--force` to:
- Clear existing automatic mappings (`source: "auto"`)
- Re-assign all touchpoints with fresh randomization
- Useful for testing different clustering scenarios

**Note**: Force mode does NOT delete manual mappings (`source: "manual"`)

## Troubleshooting

### No touchpoints assigned
- Ensure you have prospects in the database
- Check that touchpoints (calls/meetings/emails) exist
- Verify prospects have email addresses

### Uneven distribution
- This is intentional! The algorithm creates realistic patterns
- Some prospects naturally get more touchpoints (hot prospects)
- Some accounts naturally have more activity

### Missing mappings
- Ensure prospects have valid email addresses
- Check that emails are in proper format (user@domain.com)
- Verify accounts have domain information

## Related Files

- `seed-touchpoint-assignments.ts` - Main seeding logic
- `seed-touchpoint-assignments-runner.ts` - CLI runner
- `seed-utils.ts` - Shared utilities
- `db.ts` - Database connection

## Next Steps

After seeding touchpoint assignments:
1. Verify the data in Drizzle Studio: `pnpm db:studio`
2. Check touchpoint mapping effectiveness in your application
3. Run analytics queries to see engagement patterns
4. Adjust clustering factors if needed for your use case



