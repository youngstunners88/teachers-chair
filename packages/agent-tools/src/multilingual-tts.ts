import { spawn } from "child_process";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { BaseTool } from "./base-tool";
import type {
  ToolResult,
  MultilingualTTSResult,
  ProgressCallback,
  SupportedSALanguage,
} from "./types";

export interface MultilingualTTSOptions {
  language?: SupportedSALanguage;
  speaker?: string;
  speed?: number;
}

// South Africa language map for system TTS fallbacks
const LANGUAGE_VOICE_MAP: Record<SupportedSALanguage, string> = {
  en: "en",
  af: "af",
  zu: "zu",
  xh: "xh",
  st: "st",
  tn: "tn",
  nso: "nso",
};

export class MultilingualTTSTool extends BaseTool {
  name = "MultilingualTTS";
  description =
    "Text-to-speech for South African languages: English, Afrikaans, Zulu, Xhosa, Sesotho, Setswana, Sepedi.";

  // ------------------------------------------------------------------
  // Real synthesis endpoint
  // ------------------------------------------------------------------
  // TODO: Replace this with a call to the Neucodec TTS API once models
  // are downloaded and the local inference server is running.
  // Repository: https://github.com/Scicom-AI-Enterprise-Organization/TTS-API-Neucodec
  // Expected endpoint: POST http://localhost:8000/synthesize
  // Body: { text, language, speaker, speed }
  // ------------------------------------------------------------------
  async synthesize(
    text: string,
    options: MultilingualTTSOptions = {},
    onProgress?: ProgressCallback
  ): Promise<ToolResult<MultilingualTTSResult>> {
    // For now, always route to the mock/fallback so the agent never crashes.
    return this.mockSynthesize(text, options, onProgress);
  }

  // ------------------------------------------------------------------
  // Mock / fallback synthesis
  // ------------------------------------------------------------------
  async mockSynthesize(
    text: string,
    options: MultilingualTTSOptions = {},
    onProgress?: ProgressCallback
  ): Promise<ToolResult<MultilingualTTSResult>> {
    return this.safeExec(async () => {
      this.reportProgress(onProgress, "validate", 10, "Validating TTS input...");
      if (!text || text.trim().length === 0) {
        throw new Error("No text provided for synthesis.");
      }

      const lang = options.language || "en";
      const speed = Math.max(0.5, Math.min(2.0, options.speed || 1.0));
      const outputPath = resolve(`/tmp/tts-${Date.now()}.wav`);
      mkdirSync(dirname(outputPath), { recursive: true });

      this.reportProgress(onProgress, "synthesize", 40, `Synthesizing in ${lang}...`);

      // Try system TTS first (espeak on Linux, say on macOS)
      const systemTTS = await this.trySystemTTS(text, lang, outputPath);
      if (systemTTS) {
        this.reportProgress(onProgress, "done", 100, "System TTS generated.");
        return {
          audioPath: outputPath,
          duration: this.estimateDuration(text, speed),
        };
      }

      // Ultimate fallback: silent placeholder WAV so downstream agents don't crash
      this.reportProgress(onProgress, "fallback", 80, "Generating placeholder audio...");
      this.writeSilentWav(outputPath);

      this.reportProgress(onProgress, "done", 100, "Placeholder audio ready.");
      return {
        audioPath: outputPath,
        duration: this.estimateDuration(text, speed),
      };
    }, "TTS synthesis failed.");
  }

  private async trySystemTTS(
    text: string,
    lang: SupportedSALanguage,
    outputPath: string
  ): Promise<boolean> {
    return new Promise((res) => {
      const isMac = process.platform === "darwin";
      const isLinux = process.platform === "linux";

      if (isMac) {
        const voice = LANGUAGE_VOICE_MAP[lang] || "Samantha";
        const proc = spawn("say", ["-v", voice, "-o", outputPath, text]);
        proc.on("close", (code) => res(code === 0));
        proc.on("error", () => res(false));
        return;
      }

      if (isLinux) {
        // Check for espeak-ng or espeak
        const check = spawn("which", ["espeak-ng"]);
        let hasEspeakNg = false;
        check.stdout.on("data", () => {
          hasEspeakNg = true;
        });
        check.on("close", () => {
          const bin = hasEspeakNg ? "espeak-ng" : "espeak";
          const proc = spawn(bin, ["-w", outputPath, "-v", LANGUAGE_VOICE_MAP[lang] || "en", text]);
          proc.on("close", (code) => res(code === 0));
          proc.on("error", () => res(false));
        });
        check.on("error", () => res(false));
        return;
      }

      res(false);
    });
  }

  private estimateDuration(text: string, speed: number): number {
    // Rough heuristic: ~130 words per minute for educational content
    const words = text.split(/\s+/).filter(Boolean).length;
    const seconds = (words / 130) * 60;
    return Math.max(1, Math.round(seconds / speed));
  }

  private writeSilentWav(path: string): void {
    // Minimal valid WAV header for a 1-second silent mono 16-bit 44100Hz file
    const sampleRate = 44100;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = sampleRate * blockAlign; // 1 second
    const chunkSize = 36 + dataSize;

    const buffer = Buffer.alloc(44 + dataSize);
    buffer.write("RIFF", 0);
    buffer.writeUInt32LE(chunkSize, 4);
    buffer.write("WAVE", 8);
    buffer.write("fmt ", 12);
    buffer.writeUInt32LE(16, 16);
    buffer.writeUInt16LE(1, 20);
    buffer.writeUInt16LE(numChannels, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(byteRate, 28);
    buffer.writeUInt16LE(blockAlign, 32);
    buffer.writeUInt16LE(bitsPerSample, 34);
    buffer.write("data", 36);
    buffer.writeUInt32LE(dataSize, 40);
    // rest is zeros (silence)

    writeFileSync(path, buffer);
  }
}
