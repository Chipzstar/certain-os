import { type NextRequest, NextResponse } from "next/server";
import { refreshExpiringTokens } from "~/server/services/token-refresh";
import { logger } from "~/lib/logger";
import { env } from "~/env";

/**
 * Cron endpoint for refreshing OAuth tokens.
 * This should be called periodically (e.g., every 15 minutes) by a cron service.
 * 
 * POST /api/cron/refresh-tokens
 * 
 * Authentication: Uses API_KEY header for security
 */
export async function POST(request: NextRequest) {
  try {
    // Verify API key for cron authentication
    const apiKey = request.headers.get("X-API-Key");
    if (apiKey !== env.API_KEY) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    logger.info("Starting token refresh cron job");

    // Refresh all tokens expiring within the next 5 minutes
    await refreshExpiringTokens(5);

    return NextResponse.json({
      success: true,
      message: "Token refresh completed",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("Token refresh cron job failed", { error });
    return NextResponse.json(
      { 
        error: "Token refresh failed",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

