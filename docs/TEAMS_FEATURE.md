# Teams Feature Documentation

## Overview

The Teams feature allows Business Development Managers (BDMs) to create and manage their teams of Business Development Representatives (BDRs). BDMs can invite team members, track their status, and manage their team effectively.

## Features

### 1. Team Dashboard
- View total team members count
- See active members vs pending invites
- Quick access to invite new members
- Export team data (coming soon)

### 2. Team Member Management
- View all team members in a comprehensive table
- See member details (name, email, role, status)
- Track joining dates and invitation dates
- Remove team members when needed

### 3. Invitation System
- Send email invitations to BDRs
- Choose role (BDR or SDR)
- Track invitation status (pending, accepted)
- Resend invitations if needed
- Automatic expiration after 7 days

## User Interface

### Navigation
The Teams page is accessible from the sidebar under the "Settings" section. It's available to all users (not admin-only), allowing BDMs to manage their teams independently.

### Teams Page Components

#### Header Section
- **Total Members Card**: Shows total team size with breakdown of active and pending
- **Active Members Card**: Displays currently active team members
- **Pending Invites Card**: Shows invitations waiting for acceptance
- **Action Buttons**: 
  - "Invite Member" - Opens invitation dialog
  - "Export" - Export team data

#### Team Members Table
Displays all team members with the following columns:
- **Name**: Member's full name
- **Email**: Member's email address
- **Role**: BDR or SDR
- **Status**: Active (green check) or Invited (amber mail icon)
- **Date**: Joined date for active members, invited date for pending invites
- **Actions**: 
  - "Resend" button for pending invites
  - Delete button to remove members

#### Invite Member Dialog
Modal dialog with:
- Email input field
- Role selector (BDR/SDR)
- Information box explaining the invitation process
- Send Invite button

## Database Schema

### Tables Created

#### `certain-os_team`
- `id` (text, primary key)
- `name` (text, not null)
- `managerId` (text, foreign key to user)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

#### `certain-os_team_member`
- `id` (text, primary key)
- `teamId` (text, foreign key to team)
- `userId` (text, foreign key to user)
- `role` (text, default 'bdr')
- `joinedAt` (timestamp)

#### `certain-os_team_invite`
- `id` (text, primary key)
- `teamId` (text, foreign key to team)
- `email` (text, not null)
- `invitedBy` (text, foreign key to user)
- `status` (text, default 'pending')
- `expiresAt` (timestamp)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

## Setup Instructions

### 1. Run Database Migration

```bash
cd certain-os
pnpm drizzle-kit push
```

Or manually run the SQL migration:

```bash
psql -d your_database -f drizzle/0001_teams_tables.sql
```

### 2. Verify Tables Created

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_name LIKE 'certain-os_team%';
```

## Implementation Details

### File Structure

```
certain-os/src/
├── app/
│   ├── _components/
│   │   ├── teams/
│   │   │   ├── index.ts
│   │   │   ├── team-members-table.tsx
│   │   │   ├── invite-member-dialog.tsx
│   │   │   └── teams-header-section.tsx
│   │   └── dashboards/
│   │       └── teams-dashboard.tsx
│   └── teams/
│       └── page.tsx
├── components/
│   └── app-sidebar.tsx (updated)
└── server/
    └── db/
        └── schema.ts (updated)
```

### Component Descriptions

#### `TeamsDashboard`
Main container component that manages state and coordinates child components. Currently uses mock data but includes placeholder functions for API integration.

#### `TeamsHeaderSection`
Displays team statistics and provides the main action button to invite new members.

#### `TeamMembersTable`
Renders the table of team members with status badges and action buttons.

#### `InviteMemberDialog`
Modal dialog for inviting new team members with email validation and role selection.

## Next Steps - Backend Integration

To fully integrate this feature, you'll need to:

### 1. Create API Routes

Create the following API routes in `src/app/api/teams/`:

```typescript
// GET /api/teams/my-team
// Returns current user's team and members

// POST /api/teams/invite
// Body: { email: string, role: string }
// Sends invitation email and creates team_invite record

// POST /api/teams/resend-invite/:inviteId
// Resends invitation email

// DELETE /api/teams/member/:memberId
// Removes member from team

// POST /api/teams/accept-invite/:inviteId
// Accepts team invitation
```

### 2. Email Integration

Set up email service to send invitation emails:
- Include invitation link
- Add team information
- Include expiration date
- Add accept/decline buttons

### 3. Authentication Middleware

Ensure API routes check:
- User is authenticated
- User is a BDM (has permission to manage teams)
- User owns the team they're managing

### 4. Update TeamsDashboard Component

Replace mock data with real API calls:

```typescript
// Fetch team data
const { data: teamData } = useQuery(['team'], fetchTeam);

// Invite member
const inviteMutation = useMutation(
  (data: { email: string; role: string }) => 
    fetch('/api/teams/invite', {
      method: 'POST',
      body: JSON.stringify(data),
    })
);
```

## User Roles and Permissions

### BDM (Business Development Manager)
- Can create teams
- Can invite BDRs to their team
- Can view all team members
- Can remove team members
- Can resend invitations

### BDR (Business Development Representative)
- Can accept team invitations
- Can view their team
- Cannot invite other members
- Cannot remove team members

### Admin
- Full access to all teams
- Can view all teams across the organization
- Can manage any team member

## Testing

To test the Teams feature:

1. Navigate to `/teams` in your browser
2. Click "Invite Member" button
3. Enter email and select role
4. Click "Send Invite"
5. Verify the invite appears in the table with "Invited" status
6. Test the "Resend" button on pending invites
7. Test the delete button for removing members

## Styling and Design

The Teams page follows the existing CertainOS design system:
- Uses Tailwind CSS for styling
- Follows shadcn/ui component patterns
- Matches color scheme and spacing of other pages
- Responsive design with mobile-first approach

## Future Enhancements

Potential improvements for the Teams feature:

1. **Team Analytics**
   - Performance metrics per team member
   - Activity tracking
   - Goal progress

2. **Bulk Actions**
   - Invite multiple members at once
   - Bulk delete/reassign

3. **Team Hierarchy**
   - Sub-teams
   - Multiple BDMs per team
   - Team leads

4. **Communication**
   - In-app messaging
   - Team announcements
   - Notifications

5. **Advanced Permissions**
   - Custom roles per team
   - Granular permissions
   - Team-specific access controls

## Troubleshooting

### Issue: Teams menu not showing in sidebar
- Check that the user is logged in
- Verify the sidebar component is properly imported

### Issue: Invite dialog not opening
- Check browser console for errors
- Verify dialog component is properly imported

### Issue: Database errors
- Ensure migrations have been run
- Check foreign key constraints
- Verify user IDs exist in the database

## Support

For questions or issues with the Teams feature, please:
1. Check this documentation
2. Review the component source code
3. Check the browser console for errors
4. Contact the development team

