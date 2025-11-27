import crypto from "crypto";
import { and, eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { logger } from "~/lib/logger";
import { db } from "~/server/db";
import { integrationCredential } from "~/server/db/schema";
import {
    handleCallDataRecordCreated,
    handleCallDataRecordUpdated,
    handleConversationTranscriptCreated,
} from "./handlers";
import type { TranscriptPayload } from "./handlers/transcript-handlers";

/**
 * Salesloft webhook payload interface for call data record events
 * 
 */
interface SalesloftCallDataRecordPayload {
    call: null | {
        id?: number;
        [key: string]: unknown;
    };
    call_type: string;
    call_uuid: string;
    called_person: {
        _href: string;
        id: number;
    };
    created_at: string;
    dialer_recording: null | {
        id?: number;
        url?: string;
        [key: string]: unknown;
    };
    direction: "inbound" | "outbound";
    duration: number | null;
    ended_at: string | null;
    external_call_id: string;
    external_recording_id: string | null;
    from: string;
    id: number;
    metadata: {
        call_direction: "inbound" | "outbound";
        call_duration: number | null;
        call_end_time: string | null;
        call_start_time: string;
        [key: string]: unknown;
    };
    recording: {
        recording_status: string;
        status: string;
        url: string | null;
        [key: string]: unknown;
    };
    started_at: string;
    status: string;
    to: string;
    updated_at: string;
    user: {
        _href: string;
        id: number;
    };
}

/**
 * Salesloft webhook payload wrapper types
 */
type SalesloftWebhookPayload = SalesloftCallDataRecordPayload | TranscriptPayload;

type SubscriptionEvent = 'call_data_record_created' | 'call_data_record_updated' | 'conversation_transcript_created';

/**
 * Webhook endpoint for Salesloft to push call data record events.
 * 
 * POST /api/webhooks/salesloft
 * 
 * Authentication: HMAC SHA1 signature verification with callback_token
 * Header: x-salesloft-signature
 * Header: x-salesloft-event
 * Header: x-salesloft-callback-token (optional) - used for testing
 * 
 * Events:
 * - call_data_record_created: New call data record created
 * - call_data_record_updated: Call data record updated
 * - conversation_transcript_created: Conversation transcript created
 */

/**
 * Verify Salesloft webhook signature using SHA1 HMAC
 */
function verifySalesloftSignature(
    body: string,
    signature: string,
    callbackToken: string
): boolean {
    const hmac = crypto.createHmac("sha1", callbackToken);
    hmac.update(body);
    const expectedSignature = hmac.digest("hex");
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}

const TEST_CALLBACK_TOKEN = "7210cb8d714b10357e3db7b26030939394e999aa35545e712dfb3954e05f542d";

export async function POST(request: NextRequest) {
    try {
        // Get raw body for signature verification
        const body = await request.text();
        const signature = request.headers.get("x-salesloft-signature");
        const eventType = request.headers.get("x-salesloft-event");
        const _callBackToken = request.headers.get("x-salesloft-callback-token");

        logger.info("Salesloft webhook request received", {
            hasSignature: !!signature,
            hasEventType: !!eventType,
            bodyLength: body.length,
            userAgent: request.headers.get("user-agent"),
        });

        // Verify required headers are present
        if (!signature) {
            logger.error("Salesloft webhook missing x-salesloft-signature header");
            return NextResponse.json(
                { error: "Missing x-salesloft-signature header" },
                { status: 401 }
            );
        }

        if (!eventType) {
            logger.error("Salesloft webhook missing x-salesloft-event header");
            return NextResponse.json(
                { error: "Missing x-salesloft-event header" },
                { status: 400 }
            );
        }

        // Parse webhook payload
        let payload: unknown;
        try {
            payload = JSON.parse(body) as SalesloftWebhookPayload;
            logger.info("Parsed Salesloft webhook payload", { payload });
        } catch (error) {
            logger.error("Invalid JSON payload", { error, body });
            return NextResponse.json(
                {
                    error: "Invalid payload",
                    details: error instanceof Error ? error.message : "Unknown error",
                },
                { status: 400 }
            );
        }

        // Get all Salesloft integrations to find matching callback_token
        const credentials = await db
            .select()
            .from(integrationCredential)
            .where(
                and(
                    eq(integrationCredential.provider, "salesloft"),
                    eq(integrationCredential.scope, "company"),
                    eq(integrationCredential.status, "active")
                )
            );

        let matchingCredential:
            | (typeof integrationCredential.$inferSelect)
            | null = null;
        let teamId: string | null = null;
        let callbackToken: string | null = null;

        if (_callBackToken === TEST_CALLBACK_TOKEN) {
            logger.debug("Using test callback token", { callbackToken: TEST_CALLBACK_TOKEN });
            matchingCredential = credentials.find(credential => {
                if (!credential.metadata) return false;
                const metadata = JSON.parse(credential.metadata) as {
                    webhook_subscriptions?: Record<
                        SubscriptionEvent,
                        { id: number; callback_token: string }
                    >;
                };
                return metadata.webhook_subscriptions?.call_data_record_created?.callback_token === TEST_CALLBACK_TOKEN;
            }) ?? null;
            teamId = matchingCredential?.teamId ?? null;
            callbackToken = TEST_CALLBACK_TOKEN;
        } else {
            // Try each integration's callback_token to verify the signature
            for (const credential of credentials) {
                if (!credential.metadata) continue;

                try {
                    const metadata = JSON.parse(credential.metadata) as {
                        webhook_subscriptions?: Record<string, { id: number; callback_token: string }>;
                    };

                    // Get callback_token from any webhook subscription (they all use the same token)
                    const subscriptions = metadata.webhook_subscriptions ?? {};
                    const firstSubscription = Object.values(subscriptions)[0];
                    if (!firstSubscription?.callback_token) continue;

                    const token = firstSubscription.callback_token;

                    // Verify signature with this callback_token
                    if (verifySalesloftSignature(body, signature, token)) {
                        matchingCredential = credential;
                        teamId = credential.teamId;
                        callbackToken = token;
                        break;
                    }
                } catch (error) {
                    logger.warn("Failed to parse credential metadata or verify signature", {
                        credentialId: credential.id,
                        error,
                    });
                    continue;
                }
            }
        }

        logger.debug("Matching credential", {
            matchingCredential,
            teamId,
            callbackToken,
        });
        if (!matchingCredential || !teamId || !callbackToken) {
            logger.error("No matching integration found for webhook signature", {
                signaturePrefix: signature.substring(0, 8) + "...",
            });
            return NextResponse.json(
                { error: "Invalid signature" },
                { status: 401 }
            );
        }

        logger.info("Salesloft webhook authenticated", {
            teamId,
            credentialId: matchingCredential.id,
            eventType,
        });

        logger.info("Processing Salesloft webhook event", {
            eventType,
            teamId,
        });

        // Route to appropriate handler based on event type from header
        switch (eventType) {
            case "call_data_record_created":
                await handleCallDataRecordCreated(payload as SalesloftCallDataRecordPayload, teamId, matchingCredential);
                break;
            case "call_data_record_updated":
                await handleCallDataRecordUpdated(payload as SalesloftCallDataRecordPayload, teamId, matchingCredential);
                break;
            case "conversation_transcript_created":
                await handleConversationTranscriptCreated(payload as TranscriptPayload, teamId, matchingCredential);
                break;
            default:
                logger.warn("Unknown Salesloft webhook event type", { eventType });
                // Still return 200 to acknowledge receipt
                return NextResponse.json({
                    success: true,
                    message: "Event type not handled",
                    eventType,
                });
        }

        logger.info("Salesloft webhook processed successfully", {
            eventType,
            teamId,
        });

        return NextResponse.json({
            success: true,
            message: "Webhook processed successfully",
            eventType,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        logger.error("Salesloft webhook processing failed", {
            error: error instanceof Error ? error.message : "Unknown error",
            stack: error instanceof Error ? error.stack : undefined,
        });

        return NextResponse.json(
            {
                error: "Internal server error",
                message: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}

