
/**
 * Utility functions for processing Recall AI transcripts
 * Handles conversion from word-level data to readable transcript entries
 */

interface RecallWord {
  text: string;
  start_timestamp: { absolute: string | null; relative: number };
  end_timestamp: { absolute: string | null; relative: number };
}

interface RecallParticipant {
  id: number;
  name: string | null;
  is_host: boolean | null;
  platform: string | null;
  extra_data: unknown;
  email: string | null;
}

export interface RecallTranscriptSegment {
  participant: RecallParticipant;
  words: RecallWord[];
}

export interface ProcessedTranscriptEntry {
  speaker: string;
  text: string;
  timestamp: number; // Start timestamp in seconds
  endTimestamp: number; // End timestamp in seconds
  isHost: boolean;
}

/**
 * Processes raw Recall AI transcript data into readable transcript entries
 * Combines words into sentences for better readability
 */
export function processRecallTranscript(
  rawTranscript: RecallTranscriptSegment[]
): ProcessedTranscriptEntry[] {
  const processed: ProcessedTranscriptEntry[] = [];

  for (const segment of rawTranscript) {
    if (!segment.words || segment.words.length === 0) continue;

    // Combine all words in this segment into a single text
    const text = segment.words.map((word) => word.text).join(" ");

    // Get start and end timestamps
    const startTimestamp = segment.words[0]?.start_timestamp.relative ?? 0;
    const endTimestamp =
      segment.words[segment.words.length - 1]?.end_timestamp.relative ?? 0;

    processed.push({
      speaker: segment.participant.name ?? "Unknown Speaker",
      text: text.trim(),
      timestamp: startTimestamp,
      endTimestamp: endTimestamp,
      isHost: segment.participant.is_host ?? false,
    });
  }

  return processed;
}

/**
 * Formats timestamp in seconds to MM:SS format
 */
export function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

/**
 * Groups consecutive entries by the same speaker to reduce fragmentation
 * This is useful when a speaker has multiple consecutive segments
 */
export function groupConsecutiveSpeakerSegments(
  entries: ProcessedTranscriptEntry[]
): ProcessedTranscriptEntry[] {
  if (entries.length === 0) return [];

  const grouped: ProcessedTranscriptEntry[] = [];
  let currentEntry = { ...entries[0]! };

  for (let i = 1; i < entries.length; i++) {
    const entry = entries[i]!;

    // If same speaker and close in time (within 2 seconds), merge
    if (
      entry.speaker === currentEntry.speaker &&
      entry.timestamp - currentEntry.endTimestamp < 2
    ) {
      currentEntry.text += " " + entry.text;
      currentEntry.endTimestamp = entry.endTimestamp;
    } else {
      // Different speaker or gap in time - push current and start new
      grouped.push(currentEntry);
      currentEntry = { ...entry };
    }
  }

  // Push the last entry
  grouped.push(currentEntry);

  return grouped;
}

/**
 * Fetches and processes a transcript from a URL
 * Returns null if fetch fails or transcript is invalid
 */
export async function fetchAndProcessTranscript(
  transcriptUrl: string
): Promise<ProcessedTranscriptEntry[] | null> {
  try {
    const response = await fetch(transcriptUrl);
    if (!response.ok) {
      console.error("Failed to fetch transcript:", response.statusText);
      return null;
    }

    const rawTranscript =
      (await response.json()) as RecallTranscriptSegment[];

    const processed = processRecallTranscript(rawTranscript);
    return groupConsecutiveSpeakerSegments(processed);
  } catch (error) {
    console.error("Error processing transcript:", error);
    return null;
  }
}

/**
 * Salesloft transcript interfaces (RecordingTranscription schema)
 */
interface SalesloftSentenceItem {
  type: "pronunciation" | "punctuation";
  start_time: number;
  end_time: number;
  recording_attendee_id: string;
  content: string;
}

interface SalesloftSentence {
  start_time: number;
  end_time: number;
  items: SalesloftSentenceItem[];
  text: string;
  recording_attendee_id: string;
}

export interface SalesloftRecordingTranscription {
  recording_id: string;
  organization_id: string;
  recording_transcription_id: string;
  language_code: string;
  sentences: SalesloftSentence[];
}

export interface SalesloftActionItem {
  id: string;
  original_text: string;
  edited_text: string;
  created_at: string;
  updated_at: string;
}

export interface SalesloftSpeaker {
  id: string;
  user_guid: string;
  full_name: string;
  email: string;
  phone_number: string;
  auto_generated: boolean;
  is_internal: boolean;
  percent_talk_time: number;
  talk_time: number;
  external_id: string;
}

export interface SalesloftPainPoint {
  category: string;
  mentions_count: number;
  summary: string;
  mentions: Array<{
    recording_attendee_id: string;
    start_time: number;
  }>;
}

/**
 * Processes Salesloft transcript JSON (RecordingTranscription format) into ProcessedTranscriptEntry format
 */
export function processSalesloftTranscript(
  rawTranscript: SalesloftRecordingTranscription,
  speakerLookup?: Record<string, SalesloftSpeaker>
): ProcessedTranscriptEntry[] {
  const processed: ProcessedTranscriptEntry[] = [];

  for (const sentence of rawTranscript.sentences) {
    if (!sentence.text || sentence.text.trim().length === 0) continue;

    // Use recording_attendee_id as speaker identifier
    // In a real implementation, you might want to map this to actual names
    const speakerId = sentence.recording_attendee_id || "unknown";
    const speakerName = speakerLookup?.[speakerId]?.full_name?.trim();
    const resolvedSpeaker =
      speakerName && speakerName.length > 0
        ? speakerName
        : `Speaker ${speakerId}`;

    processed.push({
      speaker: resolvedSpeaker,
      text: sentence.text.trim(),
      timestamp: sentence.start_time,
      endTimestamp: sentence.end_time,
      isHost: false, // Salesloft doesn't provide host information in this format
    });
  }

  return processed;
}

