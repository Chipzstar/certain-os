import axios from "axios";
import { env } from "~/env";

const { PYTHON_BACKEND_URL, API_KEY } = env;

// Create a custom axios instance for the Python backend
const pythonClient = axios.create({
    baseURL: PYTHON_BACKEND_URL,
    headers: {
        "Content-Type": "application/json",
        "X-API-Key": String(API_KEY),
    },
});

export async function triggerBDRSync(
    bdrId: string,
    syncType: "email" | "calendar" | "all"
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
        console.error('Failed to trigger sync:', error);
        throw new Error(`Failed to trigger sync: ${error instanceof Error ? error.message : String(error)}`);
    }
}