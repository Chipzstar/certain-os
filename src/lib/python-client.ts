import 'server-only';

import axios, { AxiosError } from "axios";
import { env } from "~/env";

const { PYTHON_BACKEND_URL, PYTHON_BACKEND_API_KEY } = env;

// Create a custom axios instance for the Python backend
const pythonClient = axios.create({
    baseURL: PYTHON_BACKEND_URL,
    headers: {
        "Content-Type": "application/json",
        "X-API-Key": PYTHON_BACKEND_API_KEY,
    },
});

export async function triggerBDRSync(
    bdrId: string,
    syncType: "email" | "calendar" | "calls" | "all"
) {
    try {
        const response = await pythonClient.post("/api/sync/trigger", {
            bdr_id: bdrId,
            sync_type: syncType,
        });
        return response.data as {
            status: string;
            agent_run_id: string;
            message: string;
        };
    } catch (error: unknown) {
        if (error instanceof AxiosError) {
            console.error('Failed to trigger sync:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                url: error.config?.url
            });
            const message = (error.response?.data as { message?: string })?.message;
            throw new Error(message ?? 'Failed to trigger sync');
        } else {
            console.error('Failed to trigger sync:', error);
            throw new Error(`Failed to trigger sync: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}

export interface CalendarSyncPayload {
    calendarId: string;
    lastUpdatedTs: string | number | null | undefined;
}

export async function forwardCalendarSync(payload: CalendarSyncPayload) {
    try {
        await pythonClient.post("/api/calendar/process-sync", {
            calendar_id: payload.calendarId,
            last_updated_ts: payload.lastUpdatedTs ?? null,
        });
    } catch (error: unknown) {
        if (error instanceof AxiosError) {
            console.error("Failed to forward calendar sync:", {
                status: error.response?.status,
                statusText: error.response?.statusText,
                url: error.config?.url,
            });
            const message = (error.response?.data as { message?: string })?.message;
            throw new Error(message ?? "Failed to forward calendar sync");
        } else {
            console.error("Failed to forward calendar sync:", error);
            throw new Error(`Failed to forward calendar sync: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}

export async function forwardCalendarDeletion(calendarId: string) {
    try {
        await pythonClient.post("/api/calendar/handle-deletion", {
            calendar_id: calendarId,
        });
    } catch (error: unknown) {
        if (error instanceof AxiosError) {
            console.error("Failed to forward calendar deletion:", {
                status: error.response?.status,
                statusText: error.response?.statusText,
                url: error.config?.url,
            });
            const message = (error.response?.data as { message?: string })?.message;
            throw new Error(message ?? "Failed to forward calendar deletion");
        } else {
            console.error("Failed to forward calendar deletion:", error);
            throw new Error(`Failed to forward calendar deletion: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}

/**
 * Trigger calendar sync for a specific BDR
 */
export async function syncCalendar(bdrId: string) {
    return triggerBDRSync(bdrId, "calendar");
}

/**
 * Trigger Salesforce/Salesloft call sync
 * Note: Calls are synced at company level, but we can trigger for specific BDR
 */
export async function syncCalls(bdrId: string) {
    return triggerBDRSync(bdrId, "calls"); // Triggers Salesloft call sync
}

/**
 * Trigger Gmail email sync for a specific BDR
 */
export async function syncEmails(bdrId: string) {
    return triggerBDRSync(bdrId, "email");
}