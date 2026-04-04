export * from "./types";
export * from "./base-tool";
export * from "./markitdown";
export * from "./paddleocr";
export * from "./openmontage";
export * from "./multilingual-tts";

import { MarkItDownTool } from "./markitdown";
import { PaddleOCRTool } from "./paddleocr";
import { OpenMontageTool } from "./openmontage";
import { MultilingualTTSTool } from "./multilingual-tts";

export const AGENT_TOOLS = {
  markitdown: MarkItDownTool,
  paddleocr: PaddleOCRTool,
  openmontage: OpenMontageTool,
  multilingualTTS: MultilingualTTSTool,
} as const;
