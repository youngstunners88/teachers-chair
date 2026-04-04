import type { VoiceCommand, VoiceResult } from "./types";

// ------------------------------------------------------------------
// Intent patterns for common teacher commands.
// Each tuple is: [intentId, array of regex patterns]
// ------------------------------------------------------------------

const INTENT_PATTERNS: Array<[string, RegExp[]]> = [
  [
    "calendar.show",
    [
      /\b(calendar|schedule|timetable|diary)\b/i,
      /\bwhat('s| is) on\b/i,
      /\blesson on\b/i,
      /\bwhat do i have\b/i,
      /\bshow me my (calendar|schedule|timetable)\b/i,
    ],
  ],
  [
    "notes.create",
    [
      /\btake a note\b/i,
      /\bcapture this\b/i,
      /\bwrite (down|a note)\b/i,
      /\bremember this\b/i,
      /\bmake a note\b/i,
      /\bjot this down\b/i,
    ],
  ],
  [
    "agents.hermes",
    [
      /\bask hermes\b/i,
      /\blesson plan\b/i,
      /\bhelp me teach\b/i,
      /\bhermes\b/i,
      /\bprepare (a|my) lesson\b/i,
    ],
  ],
  [
    "agents.spacebot",
    [
      /\bask spacebot\b/i,
      /\bbuild this\b/i,
      /\bcreate a tracker\b/i,
      /\bspacebot\b/i,
      /\bmake a (tracker|builder)\b/i,
    ],
  ],
  [
    "navigation.go",
    [
      /\bgo to\b/i,
      /\bopen\b/i,
      /\bshow me\b/i,
      /\bbring up\b/i,
      /\btake me to\b/i,
      /\bnavigate to\b/i,
    ],
  ],
  [
    "general.question",
    [
      /\bwhat is\b/i,
      /\bhow do\b/i,
      /\bhow can\b/i,
      /\btell me\b/i,
      /\bcan you explain\b/i,
      /\bdo you know\b/i,
    ],
  ],
];

// ------------------------------------------------------------------
// Entity extraction patterns
// ------------------------------------------------------------------

const ENTITY_PATTERNS: Array<[string, RegExp]> = [
  [
    "date",
    /\b(today|tomorrow|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
  ],
  [
    "time",
    /\b(\d{1,2}:\d{2}\s*(am|pm)?|\d{1,2}\s*(am|pm))\b/i,
  ],
  [
    "subject",
    /\b(math|mathematics|science|biology|physics|chemistry|history|geography|english|afrikaans|zulu|xhosa|life orientation|lo|economics|accounting|business studies|cat|technology)\b/i,
  ],
  [
    "location",
    /\b(staff room|classroom|hall|office|library|lab|laboratory)\b/i,
  ],
  [
    "grade",
    /\b(grade\s*\d+|class\s*\d+[a-d]?)\b/i,
  ],
];

// ------------------------------------------------------------------
// parseIntent
// ------------------------------------------------------------------

/**
 * Parse a spoken transcript into a structured VoiceCommand.
 * Uses fast regex matching — no network calls, no API keys.
 */
export function parseIntent(transcript: string): VoiceResult<VoiceCommand> {
  if (!transcript || typeof transcript !== "string") {
    return { success: false, error: "No transcript provided." };
  }

  const rawText = transcript.trim();
  let bestIntent = "general.unknown";
  let bestConfidence = 0;

  // Score each intent pattern set
  for (const [intentId, patterns] of INTENT_PATTERNS) {
    let matches = 0;
    for (const pattern of patterns) {
      if (pattern.test(rawText)) {
        matches += 1;
      }
    }
    if (matches > 0) {
      // Simple confidence heuristic: more matches = higher confidence
      const confidence = Math.min(0.4 + matches * 0.2, 0.95);
      if (confidence > bestConfidence) {
        bestConfidence = confidence;
        bestIntent = intentId;
      }
    }
  }

  // If no explicit intent matched but it looks like a question, fall back
  if (bestConfidence === 0 && /\?\s*$/.test(rawText)) {
    bestIntent = "general.question";
    bestConfidence = 0.5;
  }

  // Extract entities
  const entities: Record<string, string> = {};
  for (const [entityName, pattern] of ENTITY_PATTERNS) {
    const match = rawText.match(pattern);
    if (match && match[0]) {
      entities[entityName] = match[0].trim();
    }
  }

  // Capture the raw target of navigation commands
  if (bestIntent === "navigation.go") {
    const navMatch = rawText.match(/\b(?:go to|open|show me|bring up|take me to|navigate to)\s+(.+)/i);
    if (navMatch && navMatch[1]) {
      entities.target = navMatch[1].trim();
    }
  }

  const command: VoiceCommand = {
    intent: bestIntent,
    entities,
    rawText,
    confidence: bestConfidence,
  };

  return { success: true, data: command };
}
