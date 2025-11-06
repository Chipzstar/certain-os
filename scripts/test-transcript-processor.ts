/**
 * Test script for transcript processing
 * Run with: tsx scripts/test-transcript-processor.ts
 */

import { readFileSync } from "fs";
import { join } from "path";

// Import the processor (adjust path as needed)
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

interface RecallTranscriptSegment {
  participant: RecallParticipant;
  words: RecallWord[];
}

interface ProcessedTranscriptEntry {
  speaker: string;
  text: string;
  timestamp: number;
  endTimestamp: number;
  isHost: boolean;
}

function processRecallTranscript(
  rawTranscript: RecallTranscriptSegment[]
): ProcessedTranscriptEntry[] {
  const processed: ProcessedTranscriptEntry[] = [];

  for (const segment of rawTranscript) {
    if (!segment.words || segment.words.length === 0) continue;

    const text = segment.words.map((word) => word.text).join(" ");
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

function groupConsecutiveSpeakerSegments(
  entries: ProcessedTranscriptEntry[]
): ProcessedTranscriptEntry[] {
  if (entries.length === 0) return [];

  const grouped: ProcessedTranscriptEntry[] = [];
  let currentEntry = { ...entries[0]! };

  for (let i = 1; i < entries.length; i++) {
    const entry = entries[i]!;

    if (
      entry.speaker === currentEntry.speaker &&
      entry.timestamp - currentEntry.endTimestamp < 2
    ) {
      currentEntry.text += " " + entry.text;
      currentEntry.endTimestamp = entry.endTimestamp;
    } else {
      grouped.push(currentEntry);
      currentEntry = { ...entry };
    }
  }

  grouped.push(currentEntry);
  return grouped;
}

function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

// Main test function
function main() {
  console.log("🔄 Loading sample transcript...\n");

  // Load the sample transcript
  const transcriptPath = join(process.cwd(), "..", "misc", "transcript.json");
  const rawData = readFileSync(transcriptPath, "utf-8");
  const rawTranscript = JSON.parse(rawData) as RecallTranscriptSegment[];

  console.log("📊 Raw transcript stats:");
  console.log(`  - Total segments: ${rawTranscript.length}`);
  console.log(
    `  - Total words: ${rawTranscript.reduce((sum, s) => sum + s.words.length, 0)}`
  );
  console.log(
    `  - Participants: ${new Set(rawTranscript.map((s) => s.participant.name)).size}\n`
  );

  // Process the transcript
  console.log("⚙️  Processing transcript...\n");
  let processed = processRecallTranscript(rawTranscript);
  console.log(`📝 Processed entries (before grouping): ${processed.length}`);

  // Group consecutive segments
  processed = groupConsecutiveSpeakerSegments(processed);
  console.log(`📝 Processed entries (after grouping): ${processed.length}\n`);

  // Show file size comparison
  const rawSize = Buffer.from(rawData).length;
  const processedSize = Buffer.from(JSON.stringify(processed)).length;
  const reduction = ((1 - processedSize / rawSize) * 100).toFixed(1);

  console.log("💾 Storage comparison:");
  console.log(`  - Raw JSON size: ${(rawSize / 1024).toFixed(2)} KB`);
  console.log(
    `  - Processed JSON size: ${(processedSize / 1024).toFixed(2)} KB`
  );
  console.log(`  - Reduction: ${reduction}%\n`);

  // Display sample of processed transcript
  console.log("📄 Sample processed transcript:\n");
  console.log("─".repeat(80));

  processed.slice(0, 10).forEach((entry) => {
    const timeStr = formatTimestamp(entry.timestamp);
    const hostBadge = entry.isHost ? " [HOST]" : "";
    console.log(`\n[${timeStr}] ${entry.speaker}${hostBadge}`);
    console.log(`${entry.text}`);
  });

  console.log("\n" + "─".repeat(80));
  console.log(
    `\n... (showing 10 of ${processed.length} total entries)\n`
  );

  // Recommendations
  console.log("💡 Recommendations:");
  console.log("  ✅ Store only transcriptUrl in database");
  console.log("  ✅ Fetch transcript on-demand when user opens transcript tab");
  console.log(
    `  ✅ Use processed format (${reduction}% smaller than raw)`
  );
  console.log(
    "  ✅ Implement virtual scrolling for transcripts > 200 entries\n"
  );
}

// Run the test
try {
  main();
} catch (error) {
  console.error("❌ Error:", error);
  process.exit(1);
}




