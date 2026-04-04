import type {
  SupportedSALanguage,
  VoiceResult,
  RecognitionResult,
  RecognitionResultCallback,
  RecognitionErrorCallback,
} from "./types";

// ------------------------------------------------------------------
// Minimal Web Speech API type stubs for TypeScript without external deps
// ------------------------------------------------------------------

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: {
    transcript: string;
    confidence: number;
  };
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

// ------------------------------------------------------------------
// VoiceRecognizer
// ------------------------------------------------------------------

export class VoiceRecognizer {
  private recognition: SpeechRecognitionInstance | null = null;
  private resultCallback: RecognitionResultCallback | null = null;
  private errorCallback: RecognitionErrorCallback | null = null;
  private isListening = false;

  /**
   * Check whether the browser supports speech recognition.
   */
  static isSupported(): boolean {
    if (typeof window === "undefined") return false;
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  /**
   * Start listening for speech.
   * @param language - BCP-47 language tag; defaults to en-ZA
   */
  start(language: SupportedSALanguage = "en-ZA"): VoiceResult<void> {
    if (typeof window === "undefined") {
      return { success: false, error: "SpeechRecognition is only available in the browser." };
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      return { success: false, error: "SpeechRecognition is not supported in this browser." };
    }

    try {
      this.recognition = new SpeechRecognitionCtor() as SpeechRecognitionInstance;
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = language;

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        const lastResult = event.results[event.results.length - 1];
        const transcript = lastResult[0].transcript.trim();
        const confidence = lastResult[0].confidence || 0;
        const isFinal = lastResult.isFinal;

        if (this.resultCallback) {
          this.resultCallback({
            success: true,
            data: { transcript, confidence, isFinal },
          });
        }
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        this.isListening = false;
        if (this.errorCallback) {
          this.errorCallback({
            success: false,
            error: `Recognition error: ${event.error}`,
          });
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };

      this.recognition.start();
      this.isListening = true;
      return { success: true };
    } catch (err) {
      this.isListening = false;
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to start recognition.",
      };
    }
  }

  /**
   * Stop listening.
   */
  stop(): VoiceResult<void> {
    try {
      if (this.recognition) {
        this.recognition.stop();
      }
      this.isListening = false;
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to stop recognition.",
      };
    }
  }

  /**
   * Register a callback for recognition results.
   */
  onResult(callback: RecognitionResultCallback): void {
    this.resultCallback = callback;
  }

  /**
   * Register a callback for recognition errors.
   */
  onError(callback: RecognitionErrorCallback): void {
    this.errorCallback = callback;
  }

  /**
   * Returns true if the recognizer is currently listening.
   */
  getListening(): boolean {
    return this.isListening;
  }
}
