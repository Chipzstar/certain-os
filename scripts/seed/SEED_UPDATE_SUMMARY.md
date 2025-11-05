# Seed File Update Summary

This document summarizes the updates made to bring the seed files in sync with the current schema (`schema.ts`).

## Overview

The seed files have been updated to be compatible with the latest database schema, which includes new tables and fields related to accounts, prospects, and enhanced meeting/call/email tracking.

## Changes Made

### 1. New File: `seed-accounts.ts`

Created a new seeding module for account entities and prospects:

- **`seedAccounts()`**: Creates 15 account entities with realistic company data
  - Includes: name, domain, Salesforce/Salesloft IDs, industry, website, employee count, revenue, location
  - Adds engagement metrics: totalTouchpoints, lastTouchedAt, engagementScore, engagementTrend
  - Populates both `salesforceData` and `salesloftData` JSON fields

- **`seedProspects()`**: Creates 30 prospects (2 per account on average)
  - Includes: name, email, title, phone, Salesforce/Salesloft IDs
  - Adds engagement metrics: totalTouchpoints, responseRate, averageResponseTime
  - Tracks meeting behavior: meetingsScheduled, meetingsAttended, meetingsNoShow, showUpRate
  - Links prospects to their parent accounts via `accountId`

### 2. Updated File: `seed-meetings.ts`

Enhanced meeting seeding with new schema fields:

**New Parameters:**
- Added `accountIds` and `prospectIds` parameters to link meetings to accounts/prospects

**New Fields Added:**
- `booked`: When the meeting was originally booked (2-7 days before meeting)
- `alerts`: JSON array of alerts for low-probability meetings
- `probability`: Show-up probability (50-90% for future meetings, 0/100 for past)
- `suggestedActions`: JSON array of suggested actions for at-risk meetings
- `accountId` & `prospectId`: Links to accounts and prospects (70% of meetings)

**Recall.ai Recording Fields:**
- `recallBotId`: Bot ID for recorded meetings
- `recordingStatus`: Status (idle, completed, etc.)
- `recordingUrl`: URL to the recording
- `transcriptUrl`: URL to the transcript
- `transcriptData`: JSON with full transcript and timestamps
- `hasRecording`: Boolean flag (50% of past meetings have recordings)
- `recordingStartedAt`, `recordingCompletedAt`, `recordingDuration`: Recording metadata
- `recordingError`: Error message if recording failed

### 3. Updated File: `seed-calls.ts`

Enhanced call seeding with account/prospect mapping:

**New Parameters:**
- Added `accountIds` and `prospectIds` parameters

**New Fields Added:**
- `accountId` & `prospectId`: Links to accounts and prospects (70% of calls)

### 4. Updated File: `seed-emails.ts`

Enhanced email conversation seeding with account/prospect mapping:

**New Parameters:**
- Added `accountIds` and `prospectIds` parameters

**New Fields Added:**
- `accountId` & `prospectId`: Links to accounts and prospects (70% of email conversations)

### 5. Updated File: `seed-dummy-data.ts` (Main Orchestrator)

Updated the main seed file to orchestrate the new seeding flow:

**Changes:**
1. Added import for `seedAccounts` and `seedProspects`
2. Updated table list to include "accounts" and "prospects"
3. Added Step 3: Seed accounts and prospects (before touchpoints)
4. Updated Steps 4-6 to pass `accountIds` and `prospectIds` to meeting/call/email seeders
5. Updated summary output to show accounts and prospects counts
6. Updated header documentation to reflect new data being seeded

**New Seeding Order:**
1. Teams and team members
2. Team invites
3. **Accounts and prospects** (new)
4. Meetings (with account/prospect links)
5. Meeting feedback
6. Calls (with account/prospect links)
7. Call insights
8. Emails (with account/prospect links)
9. Email insights
10. Performance metrics
11. Slack messages

## Usage

The seed script maintains backward compatibility with all existing flags:

```bash
# Seed all tables (including new accounts/prospects)
pnpm seed

# Seed specific tables
pnpm seed --tables=accounts,prospects
pnpm seed --tables=meetings,calls,emails

# Force re-seed (clear and recreate)
pnpm seed --force
pnpm seed --tables=accounts,prospects --force
```

## Data Volumes

- **Account Entities**: 15 accounts
- **Prospects**: 30 prospects (2 per account on average)
- **Meetings**: 15 meetings (~70% linked to accounts/prospects)
- **Calls**: 20 calls (~70% linked to accounts/prospects)
- **Email Conversations**: 25 threads (~70% linked to accounts/prospects)

## Schema Compatibility

The updated seed files are now fully compatible with the current `schema.ts`, including:

✅ All new tables: `accountEntity`, `prospect`, `touchpointMapping`  
✅ New meeting fields: `booked`, `alerts`, `probability`, `suggestedActions`, Recall.ai recording fields  
✅ New touchpoint mapping fields: `accountId`, `prospectId` on meetings, calls, and email conversations  
✅ Proper foreign key relationships and data integrity

## Testing

After updating, you can test the seed script:

```bash
# Test with a clean seed
pnpm seed --force

# Verify accounts and prospects were created
# Check that meetings/calls/emails have account/prospect links
```

## Next Steps

If you want to assign accounts/prospects to touchpoints using the intelligent clustering algorithm, you can run:

```bash
# This uses the existing touchpoint assignment module
pnpm seed-touchpoint-assignments
```

This will analyze email domains, cluster prospects by account, and assign touchpoints based on similarity scoring.




