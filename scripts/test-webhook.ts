#!/usr/bin/env tsx
/**
 * Test script for webhook endpoint
 * 
 * Usage:
 *   pnpm tsx scripts/test-webhook.ts
 * 
 * Prerequisites:
 *   - Next.js server running on localhost:3000
 *   - WEBHOOK_SECRET environment variable set
 */

import crypto from "crypto";

const WEBHOOK_URL = process.env.WEBHOOK_URL ?? "http://localhost:3000/api/webhooks/agent-sync";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

if (!WEBHOOK_SECRET) {
  console.error("❌ WEBHOOK_SECRET environment variable not set");
  process.exit(1);
}

/**
 * Generate HMAC SHA-256 signature for webhook payload
 */
function generateSignature(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
}

/**
 * Test webhook with a specific event
 */
async function testWebhook(
  eventType: string,
  data: Record<string, unknown>
): Promise<void> {
  const payload = {
    event: eventType,
    data: {
      ...data,
      timestamp: new Date().toISOString(),
    },
  };

  const payloadStr = JSON.stringify(payload);
  const signature = generateSignature(payloadStr, WEBHOOK_SECRET!);

  console.log(`\n🔔 Testing webhook: ${eventType}`);
  console.log(`📤 Payload:`, payload);
  console.log(`🔐 Signature: ${signature.substring(0, 16)}...`);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-signature": signature,
      },
      body: payloadStr,
    });

    const responseData = await response.json() as unknown;

    if (response.ok) {
      console.log(`✅ Success (${response.status}):`, responseData);
    } else {
      console.error(`❌ Error (${response.status}):`, responseData);
    }
  } catch (error) {
    console.error(`❌ Request failed:`, error);
  }
}

/**
 * Test webhook with invalid signature
 */
async function testInvalidSignature(): Promise<void> {
  const payload = {
    event: "email_sync_complete",
    data: {
      bdr_id: "550e8400-e29b-41d4-a716-446655440000",
      processed: 10,
      timestamp: new Date().toISOString(),
    },
  };

  const payloadStr = JSON.stringify(payload);
  const invalidSignature = "invalid_signature_here";

  console.log(`\n🔔 Testing invalid signature`);
  console.log(`📤 Payload:`, payload);
  console.log(`❌ Invalid Signature: ${invalidSignature}`);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-signature": invalidSignature,
      },
      body: payloadStr,
    });

    const responseData = await response.json() as unknown;

    if (response.status === 401) {
      console.log(`✅ Correctly rejected (${response.status}):`, responseData);
    } else {
      console.error(`❌ Should have rejected with 401, got ${response.status}:`, responseData);
    }
  } catch (error) {
    console.error(`❌ Request failed:`, error);
  }
}

/**
 * Run all tests
 */
async function runTests(): Promise<void> {
  console.log("🧪 Starting webhook tests...");
  console.log(`📍 Webhook URL: ${WEBHOOK_URL}`);

  // Test 1: Email sync complete
  await testWebhook("email_sync_complete", {
    bdr_id: "550e8400-e29b-41d4-a716-446655440000",
    agent_run_id: "650e8400-e29b-41d4-a716-446655440001",
    processed: 15,
    failed: 0,
    metadata: {
      sync_duration_ms: 5432,
      emails_classified: 15,
    },
  });

  // Test 2: Calendar sync complete
  await testWebhook("calendar_sync_complete", {
    bdr_id: "550e8400-e29b-41d4-a716-446655440000",
    agent_run_id: "650e8400-e29b-41d4-a716-446655440002",
    processed: 8,
    failed: 0,
    metadata: {
      meetings_synced: 8,
      date_range: "2025-10-29 to 2025-11-29",
    },
  });

  // Test 3: Call sync complete
  await testWebhook("call_sync_complete", {
    bdr_id: "550e8400-e29b-41d4-a716-446655440000",
    agent_run_id: "650e8400-e29b-41d4-a716-446655440003",
    processed: 12,
    failed: 1,
    metadata: {
      calls_analyzed: 12,
      insights_generated: 5,
    },
  });

  // Test 4: Agent error
  await testWebhook("agent_error", {
    bdr_id: "550e8400-e29b-41d4-a716-446655440000",
    agent_run_id: "650e8400-e29b-41d4-a716-446655440004",
    processed: 5,
    failed: 3,
    error_message: "Gmail API rate limit exceeded",
    metadata: {
      error_type: "RateLimitError",
      retry_after: 60,
    },
  });

  // Test 5: Invalid signature (should fail)
  await testInvalidSignature();

  // Test 6: Missing signature (should fail)
  console.log(`\n🔔 Testing missing signature`);
  try {
    const payload = {
      event: "email_sync_complete",
      data: {
        bdr_id: "550e8400-e29b-41d4-a716-446655440000",
        processed: 10,
        timestamp: new Date().toISOString(),
      },
    };

    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseData = await response.json() as unknown;

    if (response.status === 401) {
      console.log(`✅ Correctly rejected (${response.status}):`, responseData);
    } else {
      console.error(`❌ Should have rejected with 401, got ${response.status}:`, responseData);
    }
  } catch (error) {
    console.error(`❌ Request failed:`, error);
  }

  console.log("\n✅ All tests completed!");
}

// Run tests
runTests().catch((error) => {
  console.error("Test suite failed:", error);
  process.exit(1);
});

