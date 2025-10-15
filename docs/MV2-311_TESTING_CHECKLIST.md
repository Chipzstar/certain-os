# MV2-311 Backend Integration Testing Checklist

## Pre-Testing Setup

- [ ] Ensure database is running and accessible
- [ ] Environment variables are configured (`DATABASE_URL`, etc.)
- [ ] Admin user exists with ID `ecfdab99-80b1-46a4-ab4b-ac65a4e9c2d7`
- [ ] Run `pnpm install` to install dependencies
- [ ] Run `pnpm db:push` to ensure schema is up to date

## Database Seeding

- [ ] Ensure at least 1 user exists in database (other than BDM)
- [ ] Run `pnpm db:seed` successfully
- [ ] Verify console output shows:
  - [ ] 1 Team created
  - [ ] Up to 3 BDR users added to team
  - [ ] 15 Meetings created
  - [ ] 20 Calls created
  - [ ] 25 Email conversations created
  - [ ] 12 Email insights created
- [ ] No errors in console output
- [ ] Script completes and exits cleanly

## Meetings Router Testing

### Basic Query (`getMeetings`)
- [ ] Navigate to `/test/backend-integration`
- [ ] Switch to "Meetings" tab
- [ ] Verify meetings data loads
- [ ] Check table displays:
  - [ ] Title
  - [ ] Meeting type badge
  - [ ] Status badge
  - [ ] Start time
  - [ ] Attendee count
  - [ ] Sentiment badge (if available)

### Pagination
- [ ] Click "Next" button
- [ ] Verify data changes
- [ ] Verify pagination counter updates
- [ ] Click "Previous" button
- [ ] Verify returns to previous data
- [ ] Test boundary conditions (first/last page)

### Statistics (`getMeetingStats`)
- [ ] Verify statistics card displays:
  - [ ] Total Meetings count
  - [ ] Completed count
  - [ ] Scheduled count
  - [ ] No Shows count
- [ ] Verify numbers match expected data

### Filtering (Manual Testing via Code)
- [ ] Filter by BDR ID
- [ ] Filter by status
- [ ] Filter by meeting type
- [ ] Filter by date range
- [ ] Verify filtered results are correct

## Calls Router Testing

### Basic Query (`getCalls`)
- [ ] Switch to "Calls" tab
- [ ] Verify calls data loads
- [ ] Check table displays:
  - [ ] Contact name
  - [ ] Direction badge
  - [ ] Disposition badge
  - [ ] Duration
  - [ ] Purpose
  - [ ] Outcome
  - [ ] Sentiment badge (if available)

### Pagination
- [ ] Click "Next" button
- [ ] Verify data changes
- [ ] Click "Previous" button
- [ ] Verify returns to previous data

### Statistics (`getCallStats`)
- [ ] Verify statistics display:
  - [ ] Total Calls count
  - [ ] Connected count
  - [ ] Connect Rate percentage
  - [ ] Talk/Listen Ratio

### Filtering (Manual Testing via Code)
- [ ] Filter by BDR ID
- [ ] Filter by direction
- [ ] Filter by disposition
- [ ] Filter by call outcome
- [ ] Filter by call purpose
- [ ] Filter by date range

## Emails Router Testing

### Conversations Query (`getConversations`)
- [ ] Switch to "Emails" tab
- [ ] Verify conversations data loads
- [ ] Check table displays:
  - [ ] Subject
  - [ ] Status badge
  - [ ] Message count
  - [ ] Participant count
  - [ ] Last message date

### Pagination
- [ ] Click "Next" button
- [ ] Verify data changes
- [ ] Click "Previous" button
- [ ] Verify returns to previous data

### Insights (`getInsights`)
- [ ] Verify insights section displays
- [ ] Check insight cards show:
  - [ ] Title
  - [ ] Severity badge
  - [ ] Actionable badge (if applicable)
  - [ ] Description
- [ ] Verify up to 5 insights displayed

### Statistics (`getEmailStats`)
- [ ] Verify statistics display:
  - [ ] Total Conversations count
  - [ ] Sent Messages count
  - [ ] Received Messages count
  - [ ] Average Response Time (hours)

### Filtering (Manual Testing via Code)
- [ ] Filter by BDR ID
- [ ] Filter by status
- [ ] Filter messages by direction
- [ ] Filter messages by read status
- [ ] Filter insights by type
- [ ] Filter insights by severity

## Test Results Logging

- [ ] Switch to "Test Results" tab
- [ ] Verify timestamps appear for actions
- [ ] Verify pagination events are logged
- [ ] Verify errors are logged (if any)

## Team-Based Access Control

### Positive Tests (Manager with Team Access)
- [ ] BDM can see all BDR data in their team
- [ ] Statistics aggregate across all team members
- [ ] Filtering by specific BDR works

### Negative Tests (Cross-Team Access)
- [ ] Attempt to query data for BDR not in manager's team
- [ ] Verify FORBIDDEN error is returned
- [ ] Verify error message is descriptive

### Manual Verification
- [ ] Check database to confirm team associations
- [ ] Verify `getManagedTeamMemberIds` returns correct BDR IDs
- [ ] Verify all queries include team filtering

## JSON Field Parsing

### Meetings
- [ ] `attendees` array displays correctly
- [ ] `organizer` object parsed correctly
- [ ] `aiActionItems` array parsed correctly (for completed meetings)
- [ ] No JSON parsing errors in console

### Calls
- [ ] `keyTopics` array displays correctly (for connected calls)
- [ ] `salesforceData` object parsed correctly
- [ ] No JSON parsing errors in console

### Emails
- [ ] `participants` array displays correctly
- [ ] `labels` array parsed correctly
- [ ] Message `to`, `cc`, `bcc` arrays parsed correctly
- [ ] Insight `metadata` parsed correctly

## Error Handling

### Not Found Errors
- [ ] Query with invalid meeting ID returns NOT_FOUND
- [ ] Query with invalid call ID returns NOT_FOUND
- [ ] Query with invalid conversation ID returns NOT_FOUND

### Authorization Errors
- [ ] Query for BDR outside team returns FORBIDDEN
- [ ] Error messages are user-friendly

### Validation Errors
- [ ] Invalid enum values rejected
- [ ] Invalid date formats rejected
- [ ] Out-of-range limit/offset handled

## Edge Cases

### Pagination Edge Cases
- [ ] Offset beyond total returns empty array
- [ ] Limit of 0 handled gracefully
- [ ] Limit exceeding maximum (100) capped

### Date Filtering Edge Cases
- [ ] Future dates work correctly
- [ ] Past dates work correctly
- [ ] Date range with end before start handled

### Empty Results
- [ ] Empty results display appropriate message
- [ ] Statistics show 0 for empty datasets
- [ ] No runtime errors with empty data

## Performance Testing

- [ ] Page loads in reasonable time (<2s)
- [ ] Pagination is responsive
- [ ] Statistics calculate quickly
- [ ] No memory leaks in browser console
- [ ] Database queries are efficient (check logs if available)

## Browser Compatibility

- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari
- [ ] Test in Edge
- [ ] Mobile responsive design works

## Documentation Verification

- [ ] All documentation files exist and are readable
- [ ] README instructions are accurate
- [ ] Code comments are helpful
- [ ] Examples work as described

## Final Verification

- [ ] All console logs are appropriate (no debug logs in production)
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] All tests pass
- [ ] Code is committed to version control
- [ ] Pull request created (if applicable)
- [ ] Linear issue updated to "Completed"

## Sign-Off

- **Tester Name:** _________________
- **Date:** _________________
- **Environment:** Development / Staging / Production
- **Database:** dev / certain-ai (branch: ________)
- **All Tests Passed:** Yes / No
- **Issues Found:** _________________
- **Notes:** 
  _________________
  _________________
  _________________

---

## Quick Test Commands

```bash
# Setup
pnpm install
pnpm db:push
pnpm db:seed

# Start dev server
pnpm dev

# Access test page
open http://localhost:3000/test/backend-integration

# Check database
pnpm db:studio

# View logs (if using structured logging)
tail -f logs/app.log
```

## Troubleshooting

### Common Issues

**Issue:** Seed script fails with "relation does not exist"
**Solution:** Run `pnpm db:push` to create/update schema

**Issue:** Test page shows "Unauthorized"
**Solution:** Ensure you're logged in as the admin user (BDM)

**Issue:** No data showing in test page
**Solution:** Verify seed script ran successfully and created data

**Issue:** "Team member not found" errors
**Solution:** Verify admin user ID matches BDM_ID in seed script

**Issue:** JSON parsing errors
**Solution:** Check database for malformed JSON in text fields

---

**Related Documents:**
- [Backend Integration Testing Documentation](./BACKEND_INTEGRATION_TESTING.md)
- [Scripts README](../scripts/README.md)
- [Database Schema](../src/server/db/schema.ts)

**Issue:** MV2-311  
**Status:** ✅ Ready for Testing

