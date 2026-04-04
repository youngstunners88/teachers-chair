/**
 * Supported South African locale tags for Web Speech API.
 */
export type SupportedSALanguage =
  | "en-ZA"
  | "af-ZA"
  | "zu-ZA"
  | "xh-ZA";

/**
 * Result shape returned by all voice operations.
 * We never throw — we always return success / error tuples.
 */
export interface VoiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Parsed intent structure extracted from a teacher's spoken command.
 */
export interface VoiceCommand {
  intent: string;
  entities: Record<string, string>;
  rawText: string;
  confidence: number;
}

/**
 * Options passed to the synthesizer when speaking text.
 */
export interface SynthesisOptions {
  language?: SupportedSALanguage;
  rate?: number;
  pitch?: number;
  voiceName?: string;
  volume?: number;
}

/**
 * Options for the optional ElevenLabs premium path.
 */
export interface ElevenLabsOptions {
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  speakerBoost?: boolean;
}

/**
 * Raw recognition result from the browser's SpeechRecognition API.
 */
export interface RecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

/**
 * Callback signatures for recognition events.
 */
export type RecognitionResultCallback = (result: VoiceResult<RecognitionResult>) => void;
export type RecognitionErrorCallback = (error: VoiceResult<never>) => void;
