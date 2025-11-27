# Agent Actions System

## Overview

The Agent Actions system provides visibility into actions performed by AI agents, including Salesforce notes, CRM actions, Slack messages, and meeting feedback. Each action is linked to an agent run for complete audit trails.

## Database Schema

### Action Tables with Agent Run Linking

All action tables include an `agentRunId` field that references `agentRun.id`:

```typescript
// Salesforce Notes
export const salesforceNote = createTable("salesforce_note", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id),
  teamId: text("teamId").notNull().references(() => team.id),
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),
  // ... other fields
});

// CRM Actions
export const crmAction = createTable("crm_action", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id),
  teamId: text("teamId").notNull().references(() => team.id),
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),
  // ... other fields
});

// Slack Messages
export const slackMessage = createTable("slack_message", {
  id: text("id").primaryKey(),
  sentToBdrId: text("sentToBdrId").notNull().references(() => user.id),
  teamId: text("teamId").notNull().references(() => team.id),
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),
  // ... other fields
});

// Meeting Feedback
export const meetingFeedback = createTable("meeting_feedback", {
  id: text("id").primaryKey(),
  meetingId: text("meetingId").notNull().references(() => meeting.id),
  bdrId: text("bdrId").notNull().references(() => user.id),
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),
  // ... other fields
});

// Call Insights
export const callInsight = createTable("call_insight", {
  id: text("id").primaryKey(),
  bdrId: text("bdrId").notNull().references(() => user.id),
  teamId: text("teamId").notNull().references(() => team.id),
  agentRunId: text("agentRunId").references(() => agentRun.id, { onDelete: "set null" }),
  callId: text("callId").notNull().references(() => call.id),
  // ... other fields
});
```

### Agent Run Metadata

The `agentRun.metadata` JSON field stores additional action details:

```typescript
{
  // CRM actions
  "crm_actions": [
    {
      "touchpoint_type": "meeting" | "call" | "email",
      "touchpoint_id": "uuid",
      "tasks_created": 1,
      "stage_updates": 0,
      "actions": ["Created note", "Created task"],
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Slack messages
  "slack_messages": [
    {
      "message_id": "uuid",
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Meeting feedbacks
  "meeting_feedbacks": [
    {
      "feedback_id": "uuid",
      "meeting_id": "uuid",
      "meeting_url": "https://...",
      "sentiment": "positive",
      "summary": "Meeting summary text",
      "prospect_qualification": "qualified",
      "qualification_score": 85,
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Meeting analysis updates (no dedicated table)
  "meeting_analysis_updates": [
    {
      "meeting_id": "uuid",
      "action_items_count": 3,
      "meeting_url": "https://...",
      "quality_score": 85,
      "sentiment": "positive",
      "summary": "Meeting summary text",
      "key_topics": ["topic1", "topic2"],
      "next_steps": "Follow up on proposal",
      "pain_points": ["pain1", "pain2"],
      "prospect_qualification": "qualified",
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Engagement score updates (no dedicated table)
  "engagement_score_updates": [
    {
      "entity_type": "meeting" | "call" | "email" | "account" | "prospect",
      "entity_id": "uuid",
      "previous_score": 50,
      "new_score": 75,
      "factors": ["factor1", "factor2"],
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Show up probability updates (no dedicated table)
  "show_up_probability_updates": [
    {
      "meeting_id": "uuid",
      "previous_probability": 0.70,
      "probability": 0.85,
      "factors": ["factor1", "factor2"],
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Account syncs (no dedicated table)
  "account_syncs": [
    {
      "processed": 10,
      "failed": 0,
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Prospect syncs (no dedicated table)
  "prospect_syncs": [
    {
      "processed": 5,
      "failed": 1,
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Call insights
  "call_insights": [
    {
      "insight_id": "uuid",
      "call_id": "uuid",
      "insight_type": "low_question_count",
      "quality_score": 75,
      "severity": "info" | "warning" | "critical",
      "priority": "low" | "medium" | "high" | "best-practice",
      "confidence": 0.85,
      "recommendations": ["recommendation1", "recommendation2"],
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## Webhook Handler Implementation

### Handler Pattern

All webhook handlers follow a consistent pattern:

```typescript
export async function handleActionCreated(data: WebhookPayload["data"]) {
  logger.info("Action created", {
    agentRunId: data.agent_run_id,
    actionId: data.action_id,
  });

  // Step 1: Update action record with agentRunId (if applicable)
  if (data.agent_run_id && data.action_id) {
    await db
      .update(actionTable)
      .set({ agentRunId: data.agent_run_id })
      .where(eq(actionTable.id, data.action_id));
  }

  // Step 2: Update agentRun metadata for audit trail
  if (data.agent_run_id) {
    const existingRun = await db.query.agentRun.findFirst({
      where: eq(agentRun.id, data.agent_run_id),
    });

    if (existingRun) {
      const metadata = existingRun.metadata 
        ? JSON.parse(existingRun.metadata) 
        : {};

      if (!metadata.actions) {
        metadata.actions = [];
      }

      metadata.actions.push({
        action_id: data.action_id,
        timestamp: data.timestamp,
        // ... action-specific fields
      });

      await db
        .update(agentRun)
        .set({ metadata: JSON.stringify(metadata) })
        .where(eq(agentRun.id, data.agent_run_id));
    }
  }
}
```

### Error Handling

Handlers should gracefully handle errors without failing the webhook:

```typescript
try {
  await db.update(actionTable)...
} catch (error) {
  logger.error("Failed to update action", {
    error: error instanceof Error ? error.message : "Unknown error",
    actionId: data.action_id,
  });
  // Don't throw - log and continue
}
```

## tRPC Queries

### Get Agent Run with Actions

```typescript
// src/server/api/routers/agents.ts
export const agentsRouter = createTRPCRouter({
  getAgentRunWithActions: protectedProcedure
    .input(z.object({ runId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const agentRunWithActions = await ctx.db.query.agentRun.findFirst({
        where: eq(agentRun.id, input.runId),
        with: {
          salesforceNotes: {
            orderBy: (notes, { desc }) => [desc(notes.createdAt)],
          },
          crmActions: {
            orderBy: (actions, { desc }) => [desc(actions.createdAt)],
          },
          slackMessages: {
            orderBy: (messages, { desc }) => [desc(messages.createdAt)],
          },
          meetingFeedbacks: {
            orderBy: (feedbacks, { desc }) => [desc(feedbacks.createdAt)],
          },
          callInsights: {
            orderBy: (insights, { desc }) => [desc(insights.createdAt)],
          },
        },
      });

      if (!agentRunWithActions) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Agent run not found",
        });
      }

      // Parse metadata for field updates
      const metadata = agentRunWithActions.metadata
        ? JSON.parse(agentRunWithActions.metadata)
        : {};

      return {
        ...agentRunWithActions,
        fieldUpdates: {
          meetingAnalysis: metadata.meeting_analysis_updates || [],
          engagementScores: metadata.engagement_score_updates || [],
          showUpProbabilities: metadata.show_up_probability_updates || [],
        },
        syncs: {
          accounts: metadata.account_syncs || [],
          prospects: metadata.prospect_syncs || [],
        },
        callInsights: metadata.call_insights || [],
      };
    }),

  getActionsByAgentRun: protectedProcedure
    .input(z.object({ 
      runId: z.string().uuid(),
      actionType: z.enum(["notes", "crm_actions", "slack_messages", "feedbacks", "call_insights"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      const { runId, actionType } = input;

      // Fetch specific action type or all actions
      if (actionType === "notes") {
        return await ctx.db.query.salesforceNote.findMany({
          where: eq(salesforceNote.agentRunId, runId),
          orderBy: (notes, { desc }) => [desc(notes.createdAt)],
        });
      } else if (actionType === "crm_actions") {
        return await ctx.db.query.crmAction.findMany({
          where: eq(crmAction.agentRunId, runId),
          orderBy: (actions, { desc }) => [desc(actions.createdAt)],
        });
      } else if (actionType === "slack_messages") {
        return await ctx.db.query.slackMessage.findMany({
          where: eq(slackMessage.agentRunId, runId),
          orderBy: (messages, { desc }) => [desc(messages.createdAt)],
        });
      } else if (actionType === "feedbacks") {
        return await ctx.db.query.meetingFeedback.findMany({
          where: eq(meetingFeedback.agentRunId, runId),
          orderBy: (feedbacks, { desc }) => [desc(feedbacks.createdAt)],
        });
      } else if (actionType === "call_insights") {
        return await ctx.db.query.callInsight.findMany({
          where: eq(callInsight.agentRunId, runId),
          orderBy: (insights, { desc }) => [desc(insights.createdAt)],
        });
      }

      // Return all actions
      const [notes, crmActions, slackMessages, feedbacks, callInsights] = await Promise.all([
        ctx.db.query.salesforceNote.findMany({
          where: eq(salesforceNote.agentRunId, runId),
        }),
        ctx.db.query.crmAction.findMany({
          where: eq(crmAction.agentRunId, runId),
        }),
        ctx.db.query.slackMessage.findMany({
          where: eq(slackMessage.agentRunId, runId),
        }),
        ctx.db.query.meetingFeedback.findMany({
          where: eq(meetingFeedback.agentRunId, runId),
        }),
        ctx.db.query.callInsight.findMany({
          where: eq(callInsight.agentRunId, runId),
        }),
      ]);

      return { notes, crmActions, slackMessages, feedbacks, callInsights };
    }),
});
```

### Get Actions by BDR

```typescript
getActionsByBdr: protectedProcedure
  .input(z.object({
    bdrId: z.string(),
    startDate: z.date().optional(),
    endDate: z.date().optional(),
  }))
  .query(async ({ ctx, input }) => {
    const { bdrId, startDate, endDate } = input;

    // Build date filter
    const dateFilter = startDate && endDate
      ? and(
          gte(salesforceNote.createdAt, startDate),
          lte(salesforceNote.createdAt, endDate)
        )
      : undefined;

    // Fetch actions with agent run information
    const notes = await ctx.db.query.salesforceNote.findMany({
      where: and(
        eq(salesforceNote.bdrId, bdrId),
        dateFilter
      ),
      with: {
        agentRun: true,
      },
      orderBy: (notes, { desc }) => [desc(notes.createdAt)],
      limit: 100,
    });

    return notes;
  }),
```

## Agent Actions Data Table Component

### Display Actions with Agent Run Context

```typescript
// src/components/agent-actions-data-table.tsx
interface AgentAction {
  id: string;
  type: "note" | "crm_action" | "slack_message" | "feedback";
  agentRunId: string | null;
  createdAt: Date;
  // ... other fields
}

export function AgentActionsDataTable({ actions }: { actions: AgentAction[] }) {
  return (
    <DataTable
      columns={[
        {
          id: "type",
          header: "Action Type",
          cell: ({ row }) => <ActionTypeBadge type={row.original.type} />,
        },
        {
          id: "agentRun",
          header: "Agent Run",
          cell: ({ row }) => {
            if (!row.original.agentRunId) {
              return <span className="text-muted-foreground">Manual</span>;
            }
            return (
              <Link href={`/agent-runs/${row.original.agentRunId}`}>
                <Badge variant="outline">
                  {row.original.agentRunId.slice(0, 8)}...
                </Badge>
              </Link>
            );
          },
        },
        {
          id: "createdAt",
          header: "Created",
          cell: ({ row }) => formatDistanceToNow(row.original.createdAt),
        },
        {
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedRow(row.original.id)}
            >
              View Details
            </Button>
          ),
        },
      ]}
      data={actions}
    />
  );
}
```

### Expandable Row Details

```typescript
function ActionDetailsRow({ action }: { action: AgentAction }) {
  const { data: agentRun } = api.agents.getAgentRunWithActions.useQuery({
    runId: action.agentRunId!,
  }, {
    enabled: !!action.agentRunId,
  });

  if (!agentRun) {
    return <div>Loading...</div>;
  }

  const metadata = agentRun.metadata ? JSON.parse(agentRun.metadata) : {};

  return (
    <div className="p-4 space-y-4">
      <div>
        <h4 className="font-semibold">Agent Run Details</h4>
        <dl className="grid grid-cols-2 gap-2 mt-2">
          <dt className="text-muted-foreground">Status:</dt>
          <dd>{agentRun.status}</dd>
          <dt className="text-muted-foreground">Items Processed:</dt>
          <dd>{agentRun.itemsProcessed}</dd>
          <dt className="text-muted-foreground">Started:</dt>
          <dd>{formatDistanceToNow(agentRun.startedAt)} ago</dd>
        </dl>
      </div>

      {metadata.meeting_analysis_updates && (
        <div>
          <h4 className="font-semibold">Field Updates</h4>
          <ul className="mt-2 space-y-1">
            {metadata.meeting_analysis_updates.map((update, i) => (
              <li key={i} className="text-sm">
                Updated meeting {update.meeting_id.slice(0, 8)}... at{" "}
                {new Date(update.timestamp).toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h4 className="font-semibold">All Actions in This Run</h4>
        <div className="mt-2 space-y-2">
          <div>Notes: {agentRun.salesforceNotes.length}</div>
          <div>CRM Actions: {agentRun.crmActions.length}</div>
          <div>Slack Messages: {agentRun.slackMessages.length}</div>
          <div>Feedbacks: {agentRun.meetingFeedbacks.length}</div>
          <div>Call Insights: {agentRun.callInsights.length}</div>
        </div>
      </div>
    </div>
  );
}
```

## Audit Trail Querying

### Query Actions by Date Range

```sql
-- Get all actions created by a specific agent run
SELECT 
  'salesforce_note' as action_type,
  id,
  "createdAt",
  "agentRunId"
FROM "certain-os_salesforce_note"
WHERE "agentRunId" = 'run-uuid'

UNION ALL

SELECT 
  'crm_action' as action_type,
  id,
  "createdAt",
  "agentRunId"
FROM "certain-os_crm_action"
WHERE "agentRunId" = 'run-uuid'

UNION ALL

SELECT 
  'call_insight' as action_type,
  id,
  "createdAt",
  "agentRunId"
FROM "certain-os_call_insight"
WHERE "agentRunId" = 'run-uuid'

ORDER BY "createdAt" DESC;
```

### Query Agent Runs with Action Counts

```sql
SELECT 
  ar.id,
  ar."agentType",
  ar.status,
  ar."startedAt",
  ar."completedAt",
  COUNT(DISTINCT sn.id) as notes_count,
  COUNT(DISTINCT ca.id) as crm_actions_count,
  COUNT(DISTINCT sm.id) as slack_messages_count,
  COUNT(DISTINCT mf.id) as feedbacks_count,
  COUNT(DISTINCT ci.id) as call_insights_count
FROM "certain-os_agent_run" ar
LEFT JOIN "certain-os_salesforce_note" sn ON sn."agentRunId" = ar.id
LEFT JOIN "certain-os_crm_action" ca ON ca."agentRunId" = ar.id
LEFT JOIN "certain-os_slack_message" sm ON sm."agentRunId" = ar.id
LEFT JOIN "certain-os_meeting_feedback" mf ON mf."agentRunId" = ar.id
LEFT JOIN "certain-os_call_insight" ci ON ci."agentRunId" = ar.id
WHERE ar."scopeId" = 'bdr-user-id'
GROUP BY ar.id
ORDER BY ar."startedAt" DESC
LIMIT 50;
```

## Performance Optimization

### Database Indexes

Ensure indexes exist on `agentRunId` columns:

```sql
CREATE INDEX IF NOT EXISTS "salesforce_note_agent_run_idx" 
  ON "certain-os_salesforce_note"("agentRunId");

CREATE INDEX IF NOT EXISTS "crm_action_agent_run_idx" 
  ON "certain-os_crm_action"("agentRunId");

CREATE INDEX IF NOT EXISTS "slack_message_agent_run_idx" 
  ON "certain-os_slack_message"("agentRunId");

CREATE INDEX IF NOT EXISTS "meeting_feedback_agent_run_idx" 
  ON "certain-os_meeting_feedback"("agentRunId");

CREATE INDEX IF NOT EXISTS "call_insight_agent_run_idx" 
  ON "certain-os_call_insight"("agentRunId");
```

### Query Optimization

1. **Limit Result Sets**: Always use `LIMIT` when fetching actions
2. **Date Filters**: Add date range filters to reduce scan size
3. **Pagination**: Implement cursor-based pagination for large result sets
4. **Metadata Parsing**: Parse metadata JSON only when needed

## Monitoring and Debugging

### Webhook Delivery Monitoring

Track webhook delivery success rate:

```typescript
// Log webhook processing
logger.info("Webhook processed", {
  event: payload.event,
  agentRunId: payload.data.agent_run_id,
  processingTime: Date.now() - startTime,
});
```

### Action Linkage Rate

Monitor percentage of actions with non-null `agentRunId`:

```sql
SELECT 
  COUNT(*) FILTER (WHERE "agentRunId" IS NOT NULL) * 100.0 / COUNT(*) as linkage_rate
FROM "certain-os_salesforce_note"
WHERE "createdAt" >= NOW() - INTERVAL '7 days';
```

### Metadata Size Monitoring

Track average metadata size:

```sql
SELECT 
  AVG(LENGTH(metadata)) as avg_metadata_size,
  MAX(LENGTH(metadata)) as max_metadata_size
FROM "certain-os_agent_run"
WHERE "createdAt" >= NOW() - INTERVAL '7 days';
```

## Testing

See `certain-os/tests/integration/agent-action-linking.test.ts` for integration tests.

## Related Documentation

- [Agent Action Linking (Python Backend)](../../certain-ai-v2/docs/AGENT_ACTION_LINKING.md)
- [Webhook Integration](./WEBHOOKS.md)
- [Database Schema](./DATABASE_SCHEMA.md)


