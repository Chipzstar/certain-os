# Call Insights Implementation Summary

This document summarizes the implementation of the call insights feature, which displays AI-generated insights from completed calls.

## Overview

The call insights feature has been updated to **fetch data from the database** rather than generating insights on-the-fly via LLM. This follows the same pattern as the email insights (`emailInsight` table), where the Python backend analyzes calls after they end and writes insights to the database.

## Database Schema Changes

### New Table: `callInsight`

Added a new `callInsight` table to `src/server/db/schema.ts`:

```typescript
export const callInsight = createTable("call_insight", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id, { onDelete: "cascade" }),
  teamId: text("teamId").notNull().references(() => team.id, { onDelete: "cascade" }),
  
  insightType: text("insightType", { 
    enum: [
      "low_question_count",
      "missing_follow_up",
      "high_talk_ratio",
      "poor_objection_handling",
      "best_practice",
      "call_quality_low",
      "discovery_gap",
      "next_steps_unclear"
    ] 
  }).notNull(),
  
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: ["info", "warning", "critical"] }).notNull(),
  priority: text("priority", { enum: ["low", "medium", "high", "best-practice"] }).notNull(),
  actionable: boolean("actionable").notNull().default(false),
  
  callId: text("callId").notNull().references(() => call.id, { onDelete: "cascade" }),
  
  analysisData: text("analysisData"), // JSON: [{type, title, description}, ...]
  recommendations: text("recommendations"), // JSON: string array
  
  metadata: text("metadata"), // JSON: additional context
  
  dismissedAt: timestamp("dismissedAt"),
  dismissedBy: text("dismissedBy").references(() => user.id),
  
  createdAt: timestamp("createdAt").notNull().defaultNow(),
}, (t) => [
  index("call_insight_bdr_idx").on(t.bdrId),
  index("call_insight_team_idx").on(t.teamId),
  index("call_insight_call_idx").on(t.callId),
  index("call_insight_created_idx").on(t.createdAt),
]);
```

### Key Fields

- **insightType**: Categorizes the type of insight (e.g., low_question_count, best_practice)
- **priority**: Determines how prominently the insight is displayed (low, medium, high, best-practice)
- **analysisData**: JSON array containing detailed analysis points with type (critical/positive/warning), title, and description
- **recommendations**: JSON array of actionable recommendations for the BDR
- **metadata**: Additional context like call metrics (duration, question count, talk ratio, etc.)

## API Implementation

### New tRPC Endpoint: `getCallInsights`

Added to `src/server/api/routers/calls.ts`:

```typescript
getCallInsights: managerProcedure
  .input(
    z.object({
      bdrId: z.string().optional(),
      priority: z.enum(["low", "medium", "high", "best-practice"]).optional(),
      insightType: z.enum([...]).optional(),
      includeDissmissed: z.boolean().default(false),
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    })
  )
  .query(async ({ ctx, input }) => {
    // Fetches insights with JOINs to call and user tables
    // Filters by BDR (must be in manager's team)
    // Parses JSON fields (analysisData, recommendations, metadata)
    // Returns insights with full context
  })
```

### Query Features

- **Team-based access control**: Only fetches insights for BDRs in the manager's team
- **Flexible filtering**: By BDR, priority, insight type, dismissed status
- **Pagination**: Supports limit/offset for large result sets
- **Rich data**: JOINs with `call` and `user` tables to provide full context
- **Type-safe JSON parsing**: Parses JSON strings into strongly-typed arrays/objects

## Frontend Implementation

### 1. Server-Side Data Fetching

Updated `src/app/calls/page.tsx` to fetch call insights on the server:

```typescript
const [callsData, callStats, callInsights] = await Promise.all([
  api.calls.getCalls({ limit: 50, offset: 0 }),
  api.calls.getCallStats({}),
  api.calls.getCallInsights({ limit: 10, offset: 0 }),
]);
```

### 2. Dashboard Component

Updated `src/app/_components/dashboards/calls-dashboard.tsx`:

```typescript
type CallInsights = RouterOutputs["calls"]["getCallInsights"]["insights"];

interface RepPerformanceDashboardProps {
  calls: Calls;
  callStats: CallStats;
  callInsights: CallInsights; // New prop
}

<AICallInsightsSection insights={callInsights} />
```

### 3. AI Call Insights Section

Major updates to `src/app/_components/calls/ai-call-insights-section.tsx`:

#### Type Definitions
```typescript
type CallInsight = RouterOutputs["calls"]["getCallInsights"]["insights"][number];

interface AICallInsightsSectionProps {
  insights: CallInsight[];
}
```

#### Helper Functions
- `getInsightIcon()`: Maps insight types to appropriate icons
- `formatTimeAgo()`: Formats timestamps as relative time
- `getIconComponent()`: Returns React icon component for insight type
- `getPriorityBadge()`: Returns badge variant and label for priority levels

#### Removed Mock Data
- Removed the static `callInsightsData` array
- All insights now come from database via tRPC

#### Real Data Rendering
```typescript
{insights.map((insight) => {
  const icon = getInsightIcon(insight.insightType);
  const IconComponent = getIconComponent(icon);
  const priorityBadge = getPriorityBadge(insight.priority);
  
  return (
    <div onClick={() => setSelectedInsight(insight)}>
      {/* BDR avatar and name from insight.bdr */}
      {/* Company from insight.call.accountName */}
      {/* Call purpose from insight.call.callPurpose */}
      {/* Time from formatTimeAgo(insight.createdAt) */}
      {/* Priority badge and icon */}
    </div>
  );
})}
```

#### Detail Panel
- Updated to use `selectedInsight.analysisData` for analysis points
- Updated to use `selectedInsight.recommendations` for recommendations
- Updated to use `selectedInsight.bdr` for BDR information
- Updated to use `selectedInsight.call` for call context

#### Empty State
Added empty state when no insights are available:
```typescript
{insights.length === 0 ? (
  <div className="empty-state">
    <RiLightbulbLine />
    <p>No call insights available yet</p>
  </div>
) : (
  // Render insights
)}
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                       Python Backend                             │
│  (certain-ai-v2)                                                 │
│                                                                   │
│  1. Call ends (Salesforce sync)                                  │
│  2. Analyze call with Gemini AI                                  │
│  3. Generate insights based on transcription                     │
│  4. Write to certain-os_call_insight table                       │
│  5. Send webhook to dashboard                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PostgreSQL (Neon)                           │
│  Schema: certain-os_call_insight                                 │
│                                                                   │
│  - id, bdrId, teamId                                             │
│  - insightType, title, description                               │
│  - severity, priority, actionable                                │
│  - callId (FK to certain-os_call)                                │
│  - analysisData (JSON)                                           │
│  - recommendations (JSON)                                        │
│  - metadata (JSON)                                               │
│  - createdAt, dismissedAt, dismissedBy                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js tRPC Router                           │
│  src/server/api/routers/calls.ts                                 │
│                                                                   │
│  getCallInsights()                                               │
│  - Team-based filtering                                          │
│  - JOIN with call and user tables                                │
│  - Parse JSON fields                                             │
│  - Return typed insights                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Server Component                               │
│  src/app/calls/page.tsx                                          │
│                                                                   │
│  - Fetch insights on server                                      │
│  - Pass to RepPerformanceDashboard                               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Client Component                                │
│  src/app/_components/calls/ai-call-insights-section.tsx         │
│                                                                   │
│  - Render insights list                                          │
│  - Show detail panel on selection                                │
│  - Display analysis data and recommendations                     │
│  - Provide action buttons (assign, notify, draft email)          │
└─────────────────────────────────────────────────────────────────┘
```

## Python Backend Requirements

The Python backend (`certain-ai-v2`) needs to implement:

### 1. Call Analysis Function
```python
async def analyze_call(call_id: str) -> dict:
    """
    Analyze a completed call using Gemini AI.
    Returns insight data to be written to database.
    """
    # 1. Fetch call from database
    # 2. Analyze with Gemini (transcription, metrics)
    # 3. Generate insight data
    # 4. Return structured insight
```

### 2. Insight Generation
When to generate each insight type:
- **low_question_count**: < 5 questions in discovery/demo calls
- **missing_follow_up**: No clear next steps mentioned
- **high_talk_ratio**: BDR talk time > 60%
- **poor_objection_handling**: Objections not addressed
- **best_practice**: Excellent technique demonstrated
- **call_quality_low**: Multiple issues detected
- **discovery_gap**: Key qualification questions missed
- **next_steps_unclear**: No specific follow-up date/time

### 3. Database Write
```python
db.execute("""
    INSERT INTO "certain-os_call_insight" (
        id, "bdrId", "teamId", "insightType", title, description,
        severity, priority, actionable, "callId",
        "analysisData", recommendations, metadata, "createdAt"
    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
""", (...))
```

### 4. Webhook Notification
```python
webhook_payload = {
    "event": "call_insight_created",
    "data": {
        "insight_id": insight_id,
        "bdr_id": call['bdrId'],
        "team_id": call['teamId'],
        "call_id": call['id'],
        "insight_type": insight_data['insightType'],
        "priority": insight_data['priority']
    }
}
```

## Example Insight Data Structure

```json
{
  "insightType": "low_question_count",
  "title": "Low Discovery Question Count",
  "description": "Only 3 discovery questions were asked during this 15-minute call.",
  "severity": "warning",
  "priority": "medium",
  "analysisData": [
    {
      "type": "critical",
      "title": "Low Question Count",
      "description": "Only 3 discovery questions were asked. Aim for 8-10."
    },
    {
      "type": "warning",
      "title": "High Talk Ratio",
      "description": "You spoke for 65% of the call. Listen more."
    },
    {
      "type": "positive",
      "title": "Clear Next Steps",
      "description": "Great job setting a specific follow-up meeting."
    }
  ],
  "recommendations": [
    "Review the BANT qualification framework",
    "Practice active listening techniques",
    "Use the discovery question bank",
    "Role-play objection handling"
  ],
  "metadata": {
    "call_duration": 900,
    "talk_to_listen_ratio": 1.86,
    "question_count": 3,
    "key_topics_covered": ["pricing", "features", "timeline"]
  }
}
```

## Testing Considerations

### 1. Database Migration
Run Drizzle migration to create `call_insight` table:
```bash
cd certain-os
pnpm drizzle-kit generate
pnpm drizzle-kit push
```

### 2. Sample Data
For testing the UI before Python backend is ready:
```sql
INSERT INTO "certain-os_call_insight" (
  id, "bdrId", "teamId", "insightType", title, description,
  severity, priority, actionable, "callId",
  "analysisData", recommendations, metadata, "createdAt"
) VALUES (
  'test-insight-1',
  '<your-bdr-id>',
  '<your-team-id>',
  'low_question_count',
  'Low Discovery Question Count',
  'Only 3 discovery questions were asked during this call.',
  'warning',
  'medium',
  true,
  '<call-id>',
  '[{"type":"critical","title":"Low Question Count","description":"Only 3 discovery questions were asked."}]',
  '["Review the BANT qualification framework","Practice active listening"]',
  '{"call_duration":900,"question_count":3}',
  NOW()
);
```

### 3. tRPC API Testing
Test the endpoint in the browser console:
```typescript
// Assuming you're logged in as a BDM
const insights = await fetch('/api/trpc/calls.getCallInsights', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
});
console.log(await insights.json());
```

## Next Steps

1. **Python Backend** (Priority: High)
   - Implement call analysis with Gemini AI
   - Write insights to `call_insight` table
   - Trigger webhooks on insight creation
   - See `certain-ai-v2/docs/CALL_INSIGHTS_INTEGRATION.md` for details

2. **Database Migration** (Priority: High)
   - Generate and apply Drizzle migration for `call_insight` table
   - Verify indices are created

3. **Testing** (Priority: Medium)
   - Insert sample insights for UI testing
   - Verify tRPC endpoint works correctly
   - Test empty state and loading states

4. **Enhancements** (Priority: Low)
   - Add insight dismissal functionality
   - Implement insight filtering in UI
   - Add insight notifications via Slack
   - Track insight resolution/action taken

## Related Documentation

- `CALL_INSIGHTS_INTEGRATION.md` - Python backend integration guide
- `CALLS_PAGE_DB_GAPS.md` - Database gaps and requirements
- `CALLS_PAGE_IMPLEMENTATION_SUMMARY.md` - Calls page overall implementation
- `certain-ai-v2/BACKEND_API_SETUP.md` - Python backend setup

## Summary

The call insights feature is now fully integrated with the database:
- ✅ Database schema created (`callInsight` table)
- ✅ tRPC endpoint implemented (`getCallInsights`)
- ✅ Frontend updated to fetch and display real data
- ✅ Type-safe throughout (RouterOutputs)
- ⏳ Python backend integration pending

Once the Python backend implements call analysis and insight generation, the call insights feature will be fully functional, providing BDMs with AI-powered coaching recommendations based on actual call data.

