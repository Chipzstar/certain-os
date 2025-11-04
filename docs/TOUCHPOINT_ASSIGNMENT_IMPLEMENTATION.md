# Touchpoint Assignment Implementation

## Overview

This document describes the implementation of the touchpoint assignment seeding system, which intelligently assigns accounts and prospects to existing touchpoints (calls, meetings, and email conversations) while creating realistic engagement patterns.

## Implementation Date
November 3, 2025

## Problem Statement

The CertainAI system tracks multiple touchpoints (calls, meetings, emails) but needed a way to:
1. Link touchpoints to accounts and prospects
2. Create realistic engagement patterns (some prospects/accounts are more active than others)
3. Build touchpoint mappings for automatic email/domain-based identification
4. Support the broader goal of mapping engagement journeys across the sales funnel

## Solution Architecture

### Core Components

1. **seed-touchpoint-assignments.ts** - Main seeding logic
2. **seed-touchpoint-assignments-runner.ts** - CLI runner script
3. **Touchpoint Mapping System** - Automatic email/domain → account/prospect resolution

### Algorithm Design

#### 1. Prospect Clustering (70% Clustering Ratio)

**Goal**: Create realistic account-prospect relationships

**Process**:
- Preserve existing `prospect.accountId` relationships
- Distribute unassigned prospects across accounts (max 5 per account)
- Leave 30% of prospects as standalone (not clustered)

**Why**: In real sales environments, not all prospects belong to tracked accounts

#### 2. Hot Prospect Identification (20/60 Rule)

**Goal**: Simulate high-engagement leads

**Process**:
- Identify top 20% of prospects as "hot"
- Assign 60% of touchpoints to these hot prospects
- Distribute remaining 40% randomly across all prospects

**Why**: Pareto principle - most activity comes from a small subset of prospects

#### 3. Touchpoint Distribution (60% Clustering Factor)

**Goal**: Create natural engagement patterns

**Process**:
- For clustered touchpoints (60%): Assign to hot prospects
- For random touchpoints (40%): Distribute across all prospects
- Maintain team-based isolation (touchpoints stay within their team)

**Why**: Some prospects have multiple interactions, others have sporadic contact

#### 4. Account Resolution

**Goal**: Link touchpoints to accounts through prospect relationships

**Process**:
- Use prospect's existing `accountId` if available
- Search prospect clusters to find account association
- Leave as null if prospect is standalone

**Why**: Not all interactions happen at the account level

#### 5. Touchpoint Mapping Creation

**Goal**: Enable automatic email/domain-based identification

**Types**:
- **Email Mappings**: `prospect.email` → `(accountId, prospectId)`
  - Confidence: 0.95 (high confidence for exact email match)
  - Type: "email"
  
- **Domain Mappings**: `email.split('@')[1]` → `accountId`
  - Confidence: 0.85 (medium confidence for domain-level match)
  - Type: "domain"

**Why**: Incoming emails/calls need to be automatically linked to existing records

## Database Schema Integration

### Tables Modified

#### `certain-os_call`
- Added: `accountId` (foreign key to `certain-os_account_entity`)
- Added: `prospectId` (foreign key to `certain-os_prospect`)

#### `certain-os_meeting`
- Added: `accountId` (foreign key to `certain-os_account_entity`)
- Added: `prospectId` (foreign key to `certain-os_prospect`)

#### `certain-os_email_conversation`
- Added: `accountId` (foreign key to `certain-os_account_entity`)
- Added: `prospectId` (foreign key to `certain-os_prospect`)

### Tables Populated

#### `certain-os_touchpoint_mapping`
```typescript
{
  id: string;
  teamId: string;
  identifier: string;              // email or domain
  identifierType: "email" | "domain";
  accountId: string | null;
  prospectId: string | null;
  source: "auto" | "manual";      // Always "auto" for seeded data
  confidence: number;              // 0.95 for email, 0.85 for domain
  createdAt: timestamp;
  updatedAt: timestamp;
}
```

## Usage

### NPM Scripts (Added to package.json)

```json
{
  "db:seed:touchpoints": "pnpm with-env tsx scripts/seed-touchpoint-assignments-runner.ts",
  "db:seed:touchpoints:prod": "doppler run -p certain-os -c prd -- tsx scripts/seed-touchpoint-assignments-runner.ts"
}
```

### Command Line

```bash
# Local development
pnpm db:seed:touchpoints

# Production
pnpm db:seed:touchpoints:prod

# Force mode (re-assign everything)
pnpm db:seed:touchpoints --force
```

## Configuration Parameters

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `clusterRatio` | 0.7 (70%) | Percentage of prospects to cluster by account |
| `clusteringFactor` | 0.6 (60%) | Percentage of touchpoints to assign to hot prospects |
| `hotProspectRatio` | 0.2 (20%) | Percentage of prospects considered "hot" |
| `maxProspectsPerAccount` | 5 | Maximum prospects clustered per account |
| `emailConfidence` | 0.95 | Confidence score for email mappings |
| `domainConfidence` | 0.85 | Confidence score for domain mappings |

## Statistics & Validation

The script outputs comprehensive statistics:

### Assignment Coverage
- Percentage of calls with accounts/prospects
- Percentage of meetings with accounts/prospects
- Percentage of emails with accounts/prospects

### Engagement Patterns
- Accounts with touchpoints
- Average touchpoints per account
- Maximum touchpoints for any single account
- Prospects with touchpoints
- Average touchpoints per prospect
- Maximum touchpoints for any single prospect

### Mapping Effectiveness
- Total email mappings created
- Total domain mappings created
- Coverage percentage

## Example Scenarios

### Scenario 1: High-Engagement Prospect
```
Prospect: john@techcorp.com
- 5 calls
- 3 meetings
- 7 email conversations
Total: 15 touchpoints

Account: TechCorp Inc.
- domain: techcorp.com
- Total touchpoints: 25 (from john + sarah@techcorp.com)
```

### Scenario 2: Sporadic Contact
```
Prospect: jane@startup.io
- 1 call
- 0 meetings
- 1 email conversation
Total: 2 touchpoints

Account: StartupIO
- domain: startup.io
- Total touchpoints: 2 (only jane)
```

### Scenario 3: Standalone Prospect
```
Prospect: freelancer@gmail.com
- 1 meeting
- No account association
- Email mapping created but no domain mapping (gmail.com)
```

## Benefits

1. **Realistic Test Data**: Creates lifelike engagement patterns for testing
2. **Journey Mapping**: Enables tracking of prospect engagement across touchpoints
3. **Automatic Resolution**: Email/domain mappings allow automatic account/prospect identification
4. **Flexible Clustering**: Configurable ratios support different sales models
5. **Production Ready**: Force mode and batch processing support large datasets

## Integration Points

### With Existing Systems

1. **Gmail Integration**: Email conversations automatically linked via email mappings
2. **Calendar Integration**: Meetings linked to prospects via attendee emails
3. **Salesforce Integration**: Calls linked to accounts via contact information
4. **Analytics Dashboards**: Touchpoint data powers engagement metrics

### Future Enhancements

1. **Time-based Clustering**: Assign touchpoints chronologically (first contact → follow-up → close)
2. **Stage-based Assignment**: Link touchpoints to opportunity stages
3. **Multi-touch Attribution**: Track touchpoint effectiveness in conversion
4. **Smart Suggestions**: Recommend next touchpoints based on patterns

## Maintenance

### Re-running the Seed

Use `--force` flag to:
- Clear all automatic mappings (`source: "auto"`)
- Re-assign all touchpoints with fresh randomization
- Test different clustering scenarios

**Note**: Manual mappings (`source: "manual"`) are preserved

### Updating Parameters

Edit `seed-touchpoint-assignments.ts`:
```typescript
const { clusters, standaloneProspects } = createProspectClusters(
  prospects,
  accounts,
  0.7  // ← Change clustering ratio here
);

const assignments = assignTouchpointsToProspects(
  touchpoints,
  prospects,
  clusters,
  0.6  // ← Change clustering factor here
);
```

## Testing Recommendations

1. **Verify Distribution**: Run statistics query to ensure realistic patterns
2. **Check Mappings**: Confirm email/domain mappings in Drizzle Studio
3. **Test Resolution**: Send test emails and verify automatic prospect matching
4. **Validate Clustering**: Check that hot prospects have multiple touchpoints
5. **Account Integrity**: Ensure account-prospect relationships are logical

## Performance Considerations

- **Batch Processing**: Updates in batches of 50 to avoid connection limits
- **Indexing**: Leverages existing indexes on `accountId`, `prospectId`
- **Transaction Safety**: All updates in a single transaction (rollback on error)
- **Memory Efficient**: Streams data rather than loading everything at once

## Files Created

```
certain-os/
├── scripts/
│   ├── seed/
│   │   ├── seed-touchpoint-assignments.ts      # Main seeding logic
│   │   └── README-TOUCHPOINT-ASSIGNMENTS.md    # Usage documentation
│   └── seed-touchpoint-assignments-runner.ts   # CLI runner
├── docs/
│   └── TOUCHPOINT_ASSIGNMENT_IMPLEMENTATION.md # This file
└── package.json                                # Updated with npm scripts
```

## Support & Troubleshooting

### Common Issues

**Q: Why aren't all touchpoints assigned?**
A: Check that prospects have email addresses and that touchpoints exist in the database.

**Q: Why do some accounts have many more touchpoints?**
A: This is intentional - the algorithm creates realistic patterns where some accounts are more active.

**Q: Can I change the clustering parameters?**
A: Yes, edit the constants in `seed-touchpoint-assignments.ts` and re-run with `--force`.

**Q: What happens to existing assignments?**
A: Without `--force`, existing assignments are preserved. With `--force`, only automatic mappings are cleared.

### Debug Mode

Add logging to see detailed assignment process:
```typescript
console.log("Assigning touchpoint:", touchpoint.id);
console.log("To prospect:", prospect.id);
console.log("Via account:", accountId);
```

## Conclusion

This implementation provides a robust, configurable system for assigning touchpoints to accounts and prospects while maintaining realistic engagement patterns. The touchpoint mapping system enables automatic resolution of future interactions, supporting the broader goal of comprehensive engagement tracking across the sales funnel.



