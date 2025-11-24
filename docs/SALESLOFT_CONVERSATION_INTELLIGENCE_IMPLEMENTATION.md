# Salesloft Conversation Intelligence Implementation

## Summary

Implemented Linear issues MV2-438 and MV2-439 to enhance call transcript information extraction and display conversation intelligence data from Salesloft's extensive conversation endpoint.

## Changes Made

### 1. Database Schema Updates

**File:** `certain-os/src/server/db/schema.ts`

Added new columns to the `call` table:
- `salesloftConversationId` - Salesloft conversation ID (for accessing recordings, transcripts, and AI intelligence)
- `speakers` - JSON array of attendees with talk time percentages
- `painPoints` - JSON array of identified pain points from key moments
- `salesloftAiSummary` - AI-generated summary from Salesloft Conversation Intelligence
- `actionItems` - JSON array of action items from the conversation

Added index:
- `call_salesloft_conversation_idx` - Index on `salesloftConversationId`
- `call_salesloft_conversation_id_unique` - Unique constraint on `salesloftConversationId` (when not null)

### 2. Python Backend Updates

#### Salesloft API Client

**File:** `certain-ai-v2/app/utils/salesloft_client.py`

Added new methods:
- `get_conversation_extensive(conversation_id)` - Fetches extensive conversation data including AI intelligence, speakers, pain points, summary, and action items
- `get_conversation_recording(conversation_id)` - Fetches conversation recording media URL

#### Transcript Webhook Processing

**File:** `certain-ai-v2/app/agents/salesloft_call_agent.py`

Updated `process_conversation_transcript_background()` to:
1. Fetch extensive conversation data when processing transcripts
2. Fetch conversation recording URL
3. Extract and parse:
   - Speakers with talk time percentages
   - Pain points from key moments
   - AI-generated summary
   - Action items
4. Store all conversation intelligence data in the `call` table
5. Update call record with `salesloftConversationId` and `recordingUrl`

Added helper function:
- `_extract_pain_points(conversation_data)` - Extracts pain points from Salesloft key_moments

#### Call Record Creation

**File:** `certain-ai-v2/app/services/call_analysis_service.py`

Updated `_create_call_record()` to:
- Include `salesloftConversationId` when creating new call records
- Extract conversation_id from call data if available

### 3. Frontend Updates

#### Call Detail Drawer

**File:** `certain-os/src/app/_components/calls/call-detail-drawer.tsx`

Added new sections in the **Coach** tab:
- **Speakers** section displaying:
  - Speaker name and email
  - Internal/External badge
  - Talk time percentage
  - Talk time duration

Added new sections in the **Details** tab:
- **AI Summary** section enhanced to show:
  - Salesloft AI Summary (when available)
  - Additional Insights (our AI summary)
- **Pain Points Identified** section displaying:
  - Number of mentions
  - Summary of each pain point
- **Action Items** section displaying:
  - Numbered list of action items
  - Shows edited text if available, falls back to original text

### 4. Database Migration

**File:** `certain-os/drizzle/0024_add_salesloft_conversation_intelligence.sql`

Created migration to add new columns and indexes to the `call` table.

## Data Flow

```
Salesloft Conversation Transcript Webhook
  ↓
1. Fetch transcript JSON from URL
2. Fetch extensive conversation data (speakers, pain points, summary, action items)
3. Fetch conversation recording URL
4. Parse and extract conversation intelligence
5. Update call record with:
   - transcriptUrl
   - salesloftConversationId
   - recordingUrl
   - speakers (JSON)
   - painPoints (JSON)
   - salesloftAiSummary (text)
   - actionItems (JSON)
6. Generate enhanced AI insights with transcript data
7. Display in call detail drawer
```

## Data Structures

### Speakers JSON
```typescript
Array<{
  id: string;
  full_name: string;
  email: string;
  is_internal: boolean;
  percent_talk_time: number;  // Percentage (e.g., 50.08)
  talk_time: number;           // Milliseconds
}>
```

### Pain Points JSON
```typescript
Array<{
  category: string;
  mentions_count: number;
  summary: string;
  mentions: Array<{
    recording_attendee_id: string;
    start_time: number;
  }>;
}>
```

### Action Items JSON
```typescript
Array<{
  id: string;
  original_text: string;
  edited_text: string;
  created_at: string;
  updated_at: string;
}>
```

## Running the Migration

### Development
```bash
cd certain-os
pnpm db:push
```

### Production
```bash
cd certain-os
pnpm db:migrate:prod
```

Or run the migration SQL manually:
```bash
psql $DATABASE_URL -f drizzle/0024_add_salesloft_conversation_intelligence.sql
```

## Testing

1. **Webhook Testing**: Trigger a `conversation_transcript_created` webhook from Salesloft to test the data extraction flow
2. **UI Testing**: Open a call with conversation data in the call detail drawer to verify all sections display correctly
3. **Data Validation**: Verify that speakers, pain points, summary, and action items are correctly parsed and stored

## API Endpoints Used

- `GET /v2/conversations/{conversation_id}/extensive.json` - Fetch extensive conversation data
- `GET /v2/conversations/{conversation_id}/recording.json` - Fetch conversation recording

## Notes

- Conversation intelligence data is stored directly in the `call` table (not in `callInsight`)
- Recording URLs may expire and should be fetched when needed (similar to transcript URLs)
- Pain points are extracted from the `key_moments` field with category "Pain Points"
- Salesloft AI Summary is separate from our internal AI summary (both displayed in UI)
- All JSON fields are nullable to handle cases where Salesloft data is unavailable

## Linear Issues

- ✅ MV2-438: Improve call transcript info extraction to display on call details drawer
- ✅ MV2-439: Add conversation recording media to coach tab of call details drawer

