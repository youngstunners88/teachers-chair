/**
 * @teacher-platform/agent-voice
 *
 * Browser-native voice SDK for South African teachers.
 * Zero API keys required for basic STT + TTS.
 * ElevenLabs is an optional premium upgrade.
 */

export * from "./types";
export { VoiceRecognizer } from "./recognition";
export { VoiceSynthesizer } from "./synthesis";
export { parseIntent } from "./intents";

import { VoiceRecognizer } from "./recognition";
import { VoiceSynthesizer } from "./synthesis";
import { parseIntent } from "./intents";

export interface VoiceSession {
  recognizer: VoiceRecognizer;
  synthesizer: VoiceSynthesizer;
  parseIntent: typeof parseIntent;
}

/**
 * Factory helper that returns a ready-to-use voice session.
 *
 * Usage (inside a 'use client' component):
 *
 *   const { recognizer, synthesizer, parseIntent } = createVoiceSession();
 *
 *   recognizer.onResult((result) => {
 *     if (result.success) {
 *       const cmd = parseIntent(result.data.transcript);
 *       if (cmd.success) console.log(cmd.data.intent);
 *     }
 *   });
 *
 *   recognizer.start("en-ZA");
 *   synthesizer.speak("Hello teacher!");
 */
export function createVoiceSession(): VoiceSession {
  return {
    recognizer: new VoiceRecognizer(),
    synthesizer: new VoiceSynthesizer(),
    parseIntent,
  };
}
