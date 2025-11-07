/**
 * Utility functions for meeting recording and insights display
 */

/**
 * Action item from meeting
 */
export interface ActionItem {
  task: string;
  owner: string;
  priority: "high" | "medium" | "low";
  due_date?: string | null;
}

/**
 * Format duration in seconds to human-readable string
 * @param seconds Duration in seconds
 * @returns Formatted string like "1h 23m" or "45m"
 */
export function formatDuration(seconds: number): string {
  if (seconds === 0 || !seconds) return "0m";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Format timestamp in seconds to MM:SS or HH:MM:SS format
 * @param seconds Timestamp in seconds
 * @returns Formatted timestamp like "12:34" or "1:23:45"
 */
export function formatTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Get color for recording status badge
 * @param status Recording status
 * @returns Color name for badge styling
 */
export function getRecordingStatusColor(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  const colorMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    idle: "outline",
    scheduled: "secondary",
    joining: "secondary",
    recording: "destructive",
    processing: "secondary",
    completed: "default",
    failed: "destructive",
  };
  return colorMap[status] ?? "outline";
}

/**
 * Get display label for recording status
 * @param status Recording status
 * @returns Human-readable label
 */
export function getRecordingStatusLabel(status: string): string {
  const labelMap: Record<string, string> = {
    idle: "No Recording",
    scheduled: "Recording Scheduled",
    joining: "Bot Joining",
    recording: "Recording",
    processing: "Processing",
    completed: "Recorded",
    failed: "Recording Failed",
  };
  return labelMap[status] ?? status;
}

/**
 * Get sentiment badge variant
 * @param sentiment Sentiment value
 * @returns Badge variant
 */
export function getSentimentVariant(
  sentiment: string,
): "default" | "secondary" | "destructive" {
  const variantMap: Record<string, "default" | "secondary" | "destructive"> = {
    positive: "default",
    neutral: "secondary",
    negative: "destructive",
  };
  return variantMap[sentiment] ?? "secondary";
}

/**
 * Parse action items from JSON string
 * @param actionItemsJson JSON string of action items
 * @returns Array of action items or empty array
 */
export function parseActionItems(actionItemsJson: string | null): ActionItem[] {
  if (!actionItemsJson) return [];

  try {
    const items = JSON.parse(actionItemsJson) as ActionItem[];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

/**
 * Parse transcript data from JSON string
 * @param transcriptJson JSON string of transcript
 * @returns Transcript with utterances or null
 */
export function parseTranscript(transcriptJson: string | null): {
  utterances: Array<{
    start: number;
    speaker: string;
    text: string;
  }>;
} | null {
  if (!transcriptJson) return null;

  try {
    const transcript = JSON.parse(transcriptJson) as {
      utterances: Array<{
        start: number;
        speaker: string;
        text: string;
      }>;
    };
    return transcript?.utterances ? transcript : null;
  } catch {
    return null;
  }
}

/**
 * Get priority badge variant
 * @param priority Priority level
 * @returns Badge variant
 */
export function getPriorityVariant(
  priority: string,
): "default" | "secondary" | "destructive" {
  const variantMap: Record<string, "default" | "secondary" | "destructive"> = {
    high: "destructive",
    medium: "default",
    low: "secondary",
  };
  return variantMap[priority] ?? "secondary";
}

