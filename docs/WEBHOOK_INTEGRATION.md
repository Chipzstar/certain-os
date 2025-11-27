# Webhook Integration Guide

This document describes the webhook endpoint for receiving real-time updates from Python agents.

## Overview

The webhook endpoint allows Python agents (`certain-ai-v2`) to push real-time updates to the Next.js dashboard (`certain-os`) when they complete processing tasks such as email sync, calendar sync, or encounter errors.

## Endpoint

**URL:** `/api/webhooks/agent-sync`  
**Method:** `POST`  
**Content-Type:** `application/json`

## Authentication

Webhooks are authenticated using **HMAC SHA-256** signatures to ensure requests come from trusted sources.

### Signature Generation

1. Serialize the webhook payload to JSON (compact format, no spaces)
2. Generate HMAC SHA-256 signature using the shared `WEBHOOK_SECRET`
3. Include the signature in the `x-webhook-signature` header (hex-encoded)

**Python Example:**
```python
import hmac
import hashlib
import json

payload = {"event": "email_sync_complete", "data": {...}}
payload_str = json.dumps(payload, separators=(',', ':'))
signature = hmac.new(
    webhook_secret.encode("utf-8"),
    payload_str.encode("utf-8"),
    hashlib.sha256
).hexdigest()

headers = {
    "Content-Type": "application/json",
    "x-webhook-signature": signature
}
```

**TypeScript Example:**
```typescript
import crypto from "crypto";

const payload = {event: "email_sync_complete", data: {...}};
const payloadStr = JSON.stringify(payload);
const signature = crypto
  .createHmac("sha256", webhookSecret)
  .update(payloadStr)
  .digest("hex");

const headers = {
  "Content-Type": "application/json",
  "x-webhook-signature": signature
};
```

## Webhook Events

### 1. Email Sync Complete

Triggered when email processing finishes.

**Event Type:** `email_sync_complete`

**Payload:**
```json
{
  "event": "email_sync_complete",
  "data": {
    "bdr_id": "550e8400-e29b-41d4-a716-446655440000",
    "team_id": "650e8400-e29b-41d4-a716-446655440000",
    "agent_run_id": "750e8400-e29b-41d4-a716-446655440000",
    "processed": 15,
    "failed": 0,
    "timestamp": "2025-10-29T10:30:00.000Z",
    "metadata": {
      "sync_duration_ms": 5432,
      "emails_classified": 15
    }
  }
}
```

### 2. Calendar Sync Complete

Triggered when calendar sync finishes.

**Event Type:** `calendar_sync_complete`

**Payload:**
```json
{
  "event": "calendar_sync_complete",
  "data": {
    "bdr_id": "550e8400-e29b-41d4-a716-446655440000",
    "team_id": "650e8400-e29b-41d4-a716-446655440000",
    "agent_run_id": "750e8400-e29b-41d4-a716-446655440000",
    "processed": 8,
    "failed": 0,
    "timestamp": "2025-10-29T10:30:00.000Z",
    "metadata": {
      "meetings_synced": 8,
      "date_range": "2025-10-29 to 2025-11-29"
    }
  }
}
```

### 3. Call Sync Complete

Triggered when call data sync finishes.

**Event Type:** `call_sync_complete`

**Payload:**
```json
{
  "event": "call_sync_complete",
  "data": {
    "bdr_id": "550e8400-e29b-41d4-a716-446655440000",
    "team_id": "650e8400-e29b-41d4-a716-446655440000",
    "agent_run_id": "750e8400-e29b-41d4-a716-446655440000",
    "processed": 12,
    "failed": 1,
    "timestamp": "2025-10-29T10:30:00.000Z",
    "metadata": {
      "calls_analyzed": 12,
      "insights_generated": 5
    }
  }
}
```

### 4. Agent Error

Triggered when an agent encounters an error.

**Event Type:** `agent_error`

**Payload:**
```json
{
  "event": "agent_error",
  "data": {
    "bdr_id": "550e8400-e29b-41d4-a716-446655440000",
    "team_id": "650e8400-e29b-41d4-a716-446655440000",
    "agent_run_id": "750e8400-e29b-41d4-a716-446655440000",
    "processed": 5,
    "failed": 3,
    "error_message": "Gmail API rate limit exceeded",
    "timestamp": "2025-10-29T10:30:00.000Z",
    "metadata": {
      "error_type": "RateLimitError",
      "retry_after": 60
    }
  }
}
```

## Response Format

### Success Response

**Status Code:** `200 OK`

```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "event": "email_sync_complete",
  "timestamp": "2025-10-29T10:30:00.123Z"
}
```

### Error Responses

**Invalid Signature (401 Unauthorized):**
```json
{
  "error": "Invalid signature"
}
```

**Invalid Payload (400 Bad Request):**
```json
{
  "error": "Invalid payload",
  "details": "Validation error message"
}
```

**Unknown Event Type (400 Bad Request):**
```json
{
  "error": "Unknown event type"
}
```

**Server Error (500 Internal Server Error):**
```json
{
  "error": "Internal server error",
  "message": "Error details"
}
```

## Database Updates

The webhook endpoint updates the `agentRun` table based on the event type:

### Completion Events
- Updates `status` to `"completed"`
- Sets `completedAt` timestamp
- Records `itemsProcessed` and `itemsFailed` counts
- Stores `metadata` as JSON

### Error Events
- Updates `status` to `"failed"` (or `"partial"` if some items processed)
- Sets `completedAt` timestamp
- Records `errorMessage`
- Stores error details in `metadata`

## Environment Variables

### Next.js (certain-os)

```bash
# Webhook secret for signature verification (32+ character random string)
WEBHOOK_SECRET=your-webhook-secret-here
```

### Python Backend (certain-ai-v2)

```bash
# Webhook URL (Next.js endpoint)
DASHBOARD_WEBHOOK_URL=https://your-dashboard.com/api/webhooks/agent-sync

# Webhook secret (must match Next.js)
WEBHOOK_SECRET=your-webhook-secret-here
```

## Usage in Python Backend

The Python backend includes a `WebhookManager` class in `app/utils/webhooks.py`:

```python
from app.utils.webhooks import webhook_manager

# Send webhook (synchronous)
webhook_manager.trigger(
    "email_sync_complete",
    {
        "bdr_id": bdr_id,
        "agent_run_id": run_id,
        "processed": 15,
        "failed": 0,
        "timestamp": datetime.utcnow().isoformat(),
    }
)

# Send webhook (asynchronous)
await webhook_manager.trigger_async(
    "email_sync_complete",
    {
        "bdr_id": bdr_id,
        "agent_run_id": run_id,
        "processed": 15,
        "failed": 0,
        "timestamp": datetime.utcnow().isoformat(),
    }
)
```

## Testing

### TypeScript Test Script

```bash
cd certain-os
WEBHOOK_SECRET=your-secret pnpm tsx scripts/test-webhook.ts
```

### Python Test Script

```bash
cd certain-ai-v2
export WEBHOOK_SECRET=your-secret
export DASHBOARD_WEBHOOK_URL=http://localhost:3000/api/webhooks/agent-sync
python scripts/test_webhook.py
```

## Security Considerations

1. **Signature Verification:** All webhook requests MUST include a valid signature
2. **Timing-Safe Comparison:** Signature verification uses `timingSafeEqual` to prevent timing attacks
3. **Secret Management:** Store `WEBHOOK_SECRET` securely in environment variables or secret managers
4. **Secret Synchronization:** Use the same secret in both Next.js and Python backend
5. **Secret Rotation:** When rotating secrets, update both services simultaneously and consider supporting multiple valid secrets during the transition period
5. **HTTPS Only:** In production, only accept webhooks over HTTPS
6. **Input Validation:** All webhook payloads are validated using Zod schemas

## Monitoring and Logging

### Next.js Logs

The webhook endpoint logs:
- Webhook receipt with signature verification status
- Event type and processing status
- Success/error responses
- Database update results

### Python Backend Logs

The webhook manager logs:
- Webhook send attempts
- HTTP status codes
- Timeout and error details
- Signature generation (in debug mode)

## Error Handling

### Webhook Delivery Failures

The Python backend implements basic error handling:
- **Timeouts:** 10-second timeout for webhook requests
- **HTTP Errors:** Logs status code and response body
- **Retries:** Not implemented by default (should be handled by caller)

### Recommended Retry Strategy

For production, implement exponential backoff:
```python
import time
from tenacity import retry, stop_after_attempt, wait_exponential

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10)
)
def send_webhook_with_retry(event_type, data):
    webhook_manager.trigger(event_type, data)
```

## Troubleshooting

### Webhook Not Received

1. Check Next.js server is running
2. Verify `DASHBOARD_WEBHOOK_URL` is correct
3. Check network connectivity
4. Review Python backend logs for errors

### Signature Verification Failed

1. Verify `WEBHOOK_SECRET` matches in both services
2. Check payload serialization (use compact JSON)
3. Ensure signature is hex-encoded
4. Review signature generation logic

### Database Update Failed

1. Check `agent_run_id` exists in database
2. Verify database connection
3. Review Next.js server logs for errors
4. Check database permissions

## Related Documentation

- [Backend API Setup](../certain-ai-v2/BACKEND_API_SETUP.md)
- [Multi-BDR Agent](../certain-ai-v2/docs/MULTI_BDR_AGENT.md)
- [Environment Setup](ENVIRONMENT_SETUP.md)

