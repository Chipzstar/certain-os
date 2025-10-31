import { type NextRequest, NextResponse } from "next/server";
import { refreshExpiringTokens } from "~/server/services/token-refresh";
import { logger } from "~/lib/logger";
import { env } from "~/env";

/**
 * Cron endpoint for refreshing OAuth tokens.
 * Supports both Cloud Scheduler (GET) and API key authentication (POST).
 * 
 * GET /api/cron/refresh-tokens?health_check=true
 * POST /api/cron/refresh-tokens
 * 
 * Authentication: 
 * - GET: Uses OIDC token from Cloud Scheduler
 * - POST: Uses PYTHON_BACKEND_API_KEY header for security
 */

// GET handler for Cloud Scheduler (OIDC authentication) - kept for backward compatibility
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const isHealthCheck = searchParams.get("health_check") === "true";

  try {
    if (isHealthCheck) {
      logger.info("Starting OAuth token health check (GET)", {
        timestamp: new Date().toISOString(),
        userAgent: request.headers.get("user-agent"),
      });
    } else {
      logger.info("Starting scheduled token refresh (GET)", {
        timestamp: new Date().toISOString(),
        userAgent: request.headers.get("user-agent"),
      });
    }

    // Refresh all tokens expiring within the next 5 minutes
    const result = await refreshExpiringTokens(5);

    if (isHealthCheck) {
      logger.info("OAuth token health check completed (GET)", {
        result,
        timestamp: new Date().toISOString(),
      });
    } else {
      logger.info("Scheduled token refresh completed (GET)", {
        result,
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      success: true,
      message: isHealthCheck ? "Health check completed" : "Token refresh completed",
      result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMessage = isHealthCheck ? "OAuth token health check failed" : "Scheduled token refresh failed";
    
    logger.error(errorMessage, {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: false,
        message: errorMessage,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// POST handler for API key authentication (Cloud Scheduler with Vercel)
export async function POST(request: NextRequest) {
  try {
    // Verify API key for cron authentication
    const apiKey = request.headers.get("X-API-Key");
    if (apiKey !== env.PYTHON_BACKEND_API_KEY) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    logger.info("Starting token refresh cron job (POST)", {
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get("user-agent"),
    });

    // Refresh all tokens expiring within the next 5 minutes
    const result = await refreshExpiringTokens(5);

    logger.info("Token refresh cron job completed (POST)", {
      result,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Token refresh completed",
      result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMessage = "Token refresh cron job failed";
    
    logger.error(errorMessage, {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    });
    
    return NextResponse.json(
      { 
        success: false,
        error: "Token refresh failed",
        message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

