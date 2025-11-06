# Transcript Processing Guide

## Overview

This document explains how to handle and display meeting transcripts from Recall AI in the CertainAI application. The transcript data from Recall AI is word-level granular, which can result in extremely large JSON files that are impractical to store directly in the database.

## Problem Statement

Recall AI provides transcripts in the following format:

```json
[
  {
    "participant": {
      "id": number,
      "name": string | null,
      "is_host": boolean | null,
      "platform": string | null,
      "extra_data": json | null,
      "email": string | null
    },
    "words": [
      {
        "text": string,
        "start_timestamp": { "absolute": string | null, "relative": number },
        "end_timestamp": { "absolute": string | null, "relative": number }
      }
    ]
  }
]
```

**Challenges:**
- Each word is a separate entry with timestamps
- A 30-minute meeting can have 3,000+ word entries
- Storing this directly in the database is inefficient
- The raw format is not user-friendly for display

## Solution Architecture

### 1. Database Storage Strategy

**Recommended Approach:** Store only the transcript URL, not the full JSON

```typescript
// In your database schema
meetings: {
  id: string;
  title: string;
  // ... other fields
  transcriptUrl: string | null;        // URL to fetch transcript from
  transcriptData: string | null;       // Optional: for backward compatibility or cached summaries
}
```

**Benefits:**
- Reduces database storage costs
- Transcript URLs from Recall AI are typically permanent
- Data can be fetched on-demand when users view the transcript tab
- Allows for lazy loading and better performance

### 2. Processing Logic

The transcript processor (`src/lib/transcript-processor.ts`) provides utilities to:

#### a. Process Raw Transcript

```typescript
import { processRecallTranscript } from "~/lib/transcript-processor";

const processed = processRecallTranscript(rawTranscriptData);
```

This function:
- Combines individual words into complete sentences per participant
- Extracts speaker information
- Calculates proper timestamps
- Identifies the host

#### b. Group Consecutive Segments

```typescript
import { groupConsecutiveSpeakerSegments } from "~/lib/transcript-processor";

const grouped = groupConsecutiveSpeakerSegments(processed);
```

This function:
- Merges consecutive segments from the same speaker
- Reduces fragmentation in the transcript
- Makes the display more readable
- Combines segments within 2 seconds of each other

#### c. Format Timestamps

```typescript
import { formatTimestamp } from "~/lib/transcript-processor";

const formattedTime = formatTimestamp(125.5); // "2:05"
```

### 3. Client-Side Implementation

The meeting detail page implements lazy loading:

```typescript
// Fetch transcript only when the transcript tab is activated
useEffect(() => {
  if (activeTab !== "transcript") return;
  if (transcriptData.length > 0) return; // Already loaded
  if (!meeting.transcriptUrl && !meeting.transcriptData) return;

  async function loadTranscript() {
    setTranscriptLoading(true);
    
    try {
      // Fetch from URL if available
      if (meeting.transcriptUrl) {
        const response = await fetch(meeting.transcriptUrl);
        const rawTranscript = await response.json();
        const processed = processRecallTranscript(rawTranscript);
        setTranscriptData(groupConsecutiveSpeakerSegments(processed));
      }
    } catch (error) {
      setTranscriptError("Failed to load transcript");
    } finally {
      setTranscriptLoading(false);
    }
  }

  void loadTranscript();
}, [activeTab, meeting.transcriptUrl]);
```

### 4. UI Display

The transcript is displayed with:

- **Speaker differentiation:** Host gets indigo styling, others get gray
- **Avatar initials:** First letters of names in circular badges
- **Timestamps:** Formatted as MM:SS
- **Grouped segments:** Reduced clutter by merging consecutive speech
- **Loading states:** Spinner while fetching
- **Error handling:** Retry button if fetch fails

## Database Migration

If you need to add the `transcriptUrl` field to your existing schema:

```sql
-- Add transcriptUrl column to meetings table
ALTER TABLE meetings 
ADD COLUMN transcript_url TEXT;

-- Optional: Create index for faster lookups
CREATE INDEX idx_meetings_transcript_url ON meetings(transcript_url);
```

For Drizzle ORM:

```typescript
export const meetings = pgTable("meetings", {
  // ... existing fields
  transcriptUrl: text("transcript_url"),
  transcriptData: text("transcript_data"), // Keep for backward compatibility
});
```

## Backend Integration

When receiving transcript data from Recall AI webhooks:

```typescript
// In your webhook handler
async function handleTranscriptReady(webhookData: RecallWebhook) {
  const { bot_id, transcript_url } = webhookData;
  
  // Store only the URL
  await db.meetings.update({
    where: { recallBotId: bot_id },
    data: {
      transcriptUrl: transcript_url,
      status: "completed",
    },
  });
}
```

## Performance Considerations

### For Very Large Transcripts (1+ hour meetings)

1. **Implement Virtual Scrolling:**
   ```typescript
   import { useVirtualizer } from '@tanstack/react-virtual';
   
   // Only render visible transcript entries
   ```

2. **Pagination:**
   ```typescript
   // Load transcript in chunks
   const CHUNK_SIZE = 50; // entries per page
   ```

3. **Server-Side Processing:**
   - Process transcript on backend
   - Store a summarized version
   - Provide full transcript as downloadable file

4. **Caching:**
   ```typescript
   // Cache processed transcript in memory or localStorage
   const cachedTranscript = localStorage.getItem(`transcript-${meetingId}`);
   ```

## API Endpoints

### Option 1: Direct Fetch (Current Implementation)

Client fetches directly from Recall AI URL:

```typescript
// No backend involvement
const response = await fetch(meeting.transcriptUrl);
```

**Pros:** Simple, no backend load
**Cons:** Exposes Recall AI URLs to client

### Option 2: Proxy Through Backend

Add a backend endpoint to proxy transcript requests:

```typescript
// app/api/meetings/[id]/transcript/route.ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const meeting = await db.meetings.findUnique({
    where: { id: params.id },
    select: { transcriptUrl: true },
  });

  if (!meeting?.transcriptUrl) {
    return new Response("Transcript not found", { status: 404 });
  }

  // Fetch from Recall AI
  const response = await fetch(meeting.transcriptUrl);
  const data = await response.json();

  // Process server-side for additional security/processing
  return Response.json(processRecallTranscript(data));
}
```

**Pros:** 
- Hide Recall AI URLs from client
- Server-side caching possible
- Additional processing/filtering

**Cons:** 
- Adds backend load
- Slightly higher latency

## Best Practices

1. **Storage:**
   - ✅ Store `transcriptUrl` in database
   - ✅ Optionally cache processed transcript client-side
   - ❌ Don't store full raw transcript JSON in database

2. **Loading:**
   - ✅ Lazy load on tab activation
   - ✅ Show loading spinner
   - ✅ Handle errors gracefully with retry

3. **Display:**
   - ✅ Group consecutive speaker segments
   - ✅ Format timestamps consistently
   - ✅ Differentiate host from participants
   - ✅ Use virtual scrolling for very long transcripts

4. **Error Handling:**
   - ✅ Handle network failures
   - ✅ Handle malformed JSON
   - ✅ Provide retry mechanism
   - ✅ Fallback to "No transcript available"

## Testing

Test the implementation with:

1. **Small transcript** (< 5 minutes)
2. **Medium transcript** (15-30 minutes)  
3. **Large transcript** (1+ hour)
4. **Missing transcript** (URL returns 404)
5. **Malformed JSON** (Invalid format)
6. **Network failure** (Timeout/offline)

## Future Enhancements

1. **Search within transcript:**
   ```typescript
   const [searchTerm, setSearchTerm] = useState("");
   const filtered = transcriptData.filter(entry => 
     entry.text.toLowerCase().includes(searchTerm.toLowerCase())
   );
   ```

2. **Jump to timestamp:**
   - Click timestamp to seek video player
   - Sync video playback with transcript scroll

3. **Download transcript:**
   ```typescript
   function downloadTranscript() {
     const content = transcriptData
       .map(e => `[${formatTimestamp(e.timestamp)}] ${e.speaker}: ${e.text}`)
       .join('\n\n');
     
     const blob = new Blob([content], { type: 'text/plain' });
     const url = URL.createObjectURL(blob);
     // Trigger download...
   }
   ```

4. **AI-powered highlights:**
   - Extract key moments automatically
   - Summarize long transcripts
   - Identify action items from transcript

## Troubleshooting

### Transcript not loading

1. Check if `transcriptUrl` is set in database
2. Verify URL is accessible (check CORS)
3. Check browser console for errors
4. Verify Recall AI webhook delivered transcript

### Performance issues

1. Check transcript size in Network tab
2. Implement virtual scrolling if > 200 entries
3. Consider server-side processing for very large files
4. Enable client-side caching

### Display issues

1. Verify transcript format matches expected schema
2. Check speaker names are properly extracted
3. Ensure timestamps are in seconds (not milliseconds)

## Related Files

- `/src/lib/transcript-processor.ts` - Processing utilities
- `/src/app/_components/meetings/meeting-detail-page.tsx` - UI component
- `/src/app/api/webhooks/agent-sync/handlers/transcript-handlers.ts` - Webhook handling
- Database schema with `transcriptUrl` field

## Example Usage

```typescript
// In your component
import { 
  processRecallTranscript, 
  groupConsecutiveSpeakerSegments,
  formatTimestamp 
} from "~/lib/transcript-processor";

// Fetch and process
const response = await fetch(transcriptUrl);
const rawTranscript = await response.json();
let processed = processRecallTranscript(rawTranscript);
processed = groupConsecutiveSpeakerSegments(processed);

// Display
{processed.map((entry, idx) => (
  <div key={idx}>
    <strong>{entry.speaker}</strong>
    <span>{formatTimestamp(entry.timestamp)}</span>
    <p>{entry.text}</p>
  </div>
))}
```

## Summary

By storing only the transcript URL and processing the data on-demand, we:
- ✅ Reduce database costs significantly
- ✅ Improve page load performance
- ✅ Maintain data freshness
- ✅ Provide a better user experience
- ✅ Handle very large transcripts efficiently

The implementation is backward compatible and handles both URL-based and data-based transcripts.




