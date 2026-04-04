import type {
  SupportedSALanguage,
  VoiceResult,
  SynthesisOptions,
  ElevenLabsOptions,
} from "./types";

// ------------------------------------------------------------------
// VoiceSynthesizer
// ------------------------------------------------------------------

export class VoiceSynthesizer {
  private utterance: SpeechSynthesisUtterance | null = null;

  /**
   * Check whether the browser supports speech synthesis.
   */
  static isSupported(): boolean {
    if (typeof window === "undefined") return false;
    return !!(window.speechSynthesis);
  }

  /**
   * Speak the given text using the browser's native speechSynthesis.
   * This is the PRIMARY, DEFAULT path — no API key required.
   */
  speak(text: string, options: SynthesisOptions = {}): VoiceResult<void> {
    if (typeof window === "undefined") {
      return { success: false, error: "speechSynthesis is only available in the browser." };
    }

    if (!window.speechSynthesis) {
      return { success: false, error: "speechSynthesis is not supported in this browser." };
    }

    try {
      window.speechSynthesis.cancel();

      this.utterance = new SpeechSynthesisUtterance(text);
      this.utterance.lang = options.language || "en-ZA";
      this.utterance.rate = options.rate ?? 0.9; // slightly slower for clarity
      this.utterance.pitch = options.pitch ?? 1.0;
      this.utterance.volume = options.volume ?? 1.0;

      const preferredVoice = this.findBestVoice(options.language || "en-ZA", options.voiceName);
      if (preferredVoice) {
        this.utterance.voice = preferredVoice;
      }

      window.speechSynthesis.speak(this.utterance);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to synthesize speech.",
      };
    }
  }

  /**
   * Stop any ongoing speech.
   */
  stop(): VoiceResult<void> {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return { success: false, error: "speechSynthesis is not available." };
    }
    try {
      window.speechSynthesis.cancel();
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to stop speech.",
      };
    }
  }

  /**
   * Pause speech.
   */
  pause(): VoiceResult<void> {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return { success: false, error: "speechSynthesis is not available." };
    }
    try {
      window.speechSynthesis.pause();
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to pause speech.",
      };
    }
  }

  /**
   * Resume paused speech.
   */
  resume(): VoiceResult<void> {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return { success: false, error: "speechSynthesis is not available." };
    }
    try {
      window.speechSynthesis.resume();
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to resume speech.",
      };
    }
  }

  /**
   * Get the list of available voices. Returns an empty array on the server.
   */
  getVoices(): SpeechSynthesisVoice[] {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return [];
    }
    return window.speechSynthesis.getVoices();
  }

  /**
   * Returns true if the synthesizer is currently speaking.
   */
  isSpeaking(): boolean {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return false;
    }
    return window.speechSynthesis.speaking;
  }

  /**
   * OPTIONAL premium path using ElevenLabs.
   * Only used when an API key is explicitly provided.
   */
  async speakWithElevenLabs(
    text: string,
    apiKey: string,
    options: SynthesisOptions & ElevenLabsOptions = {}
  ): Promise<VoiceResult<Blob>> {
    if (!apiKey || apiKey.trim().length === 0) {
      return { success: false, error: "ElevenLabs API key is required." };
    }

    const voiceId = options.voiceId || "21m00Tcm4TlvDq8ikWAM"; // default: Rachel
    const modelId = options.modelId || "eleven_multilingual_v2";
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Accept": "audio/mpeg",
          "Content-Type": "application/json",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: {
            stability: options.stability ?? 0.5,
            similarity_boost: options.similarityBoost ?? 0.75,
            style: options.style ?? 0.0,
            use_speaker_boost: options.speakerBoost ?? true,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          success: false,
          error: `ElevenLabs API error (${response.status}): ${errorText}`,
        };
      }

      const blob = await response.blob();
      return { success: true, data: blob };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "ElevenLabs request failed.",
      };
    }
  }

  /**
   * Find the best local voice for the requested language.
   * Prioritises exact locale matches, then language matches, then default.
   */
  private findBestVoice(
    language: SupportedSALanguage,
    voiceName?: string
  ): SpeechSynthesisVoice | undefined {
    const voices = this.getVoices();
    if (voices.length === 0) return undefined;

    // 1. Exact voice name match
    if (voiceName) {
      const exact = voices.find((v) => v.name === voiceName);
      if (exact) return exact;
    }

    // 2. Exact locale match (e.g. en-ZA)
    const exactLocale = voices.find((v) => v.lang === language);
    if (exactLocale) return exactLocale;

    // 3. Language-only match (e.g. en)
    const langPrefix = language.split("-")[0];
    const langMatch = voices.find((v) => v.lang.startsWith(langPrefix));
    if (langMatch) return langMatch;

    // 4. Fallback to first default voice
    return voices.find((v) => v.default) || voices[0];
  }
}
