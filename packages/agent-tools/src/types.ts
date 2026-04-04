/**
 * Shared types for all agent tools in the teachers-command-center monorepo.
 * These tools run in Node.js agent worker processes, not the browser.
 */

export type ToolResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

export interface ToolProgress {
  stage: string;
  percent: number;
  message?: string;
}

export type ProgressCallback = (progress: ToolProgress) => void;

export interface AgentTool {
  name: string;
  description: string;
}

export interface MarkItDownResult {
  markdown: string;
  metadata: Record<string, unknown>;
}

export interface PaddleOCRResult {
  text: string;
  boxes: Array<{
    box: number[][];
    text: string;
    score: number;
  }>;
}

export interface OpenMontageResult {
  videoPath: string;
  costEstimate: number;
  status: string;
}

export interface MultilingualTTSResult {
  audioPath: string;
  duration: number;
}

export type SupportedSALanguage =
  | "en"   // English
  | "af"   // Afrikaans
  | "zu"   // Zulu
  | "xh"   // Xhosa
  | "st"   // Sesotho
  | "tn"   // Setswana
  | "nso"; // Sepedi
