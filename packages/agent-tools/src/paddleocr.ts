import { spawn } from "child_process";
import { existsSync } from "fs";
import { resolve } from "path";
import { BaseTool } from "./base-tool";
import type { ToolResult, PaddleOCRResult, ProgressCallback } from "./types";

const VENV_PYTHON = resolve("/home/teacherchris37/teachers-command-center/.venv/bin/python");

export class PaddleOCRTool extends BaseTool {
  name = "PaddleOCR";
  description = "Lightweight OCR for images and PDFs using RapidOCR fallback.";

  async recognize(
    imagePath: string,
    onProgress?: ProgressCallback
  ): Promise<ToolResult<PaddleOCRResult>> {
    return this.safeExec(async () => {
      this.reportProgress(onProgress, "validate", 10, "Checking image...");
      const absolutePath = resolve(imagePath);
      if (!existsSync(absolutePath)) {
        throw new Error(`Image not found: ${absolutePath}`);
      }

      this.reportProgress(onProgress, "ocr", 50, "Running RapidOCR...");
      const result = await this.runRapidOCR(absolutePath);

      this.reportProgress(onProgress, "done", 100, "OCR complete.");
      return result;
    }, "OCR recognition failed.");
  }

  async recognizePDF(
    pdfPath: string,
    onProgress?: ProgressCallback
  ): Promise<ToolResult<PaddleOCRResult>> {
    return this.safeExec(async () => {
      this.reportProgress(onProgress, "validate", 10, "Checking PDF...");
      const absolutePath = resolve(pdfPath);
      if (!existsSync(absolutePath)) {
        throw new Error(`PDF not found: ${absolutePath}`);
      }

      // PDF-to-images conversion not implemented yet.
      // Return a friendly error that won't crash the agent.
      this.reportProgress(onProgress, "blocked", 100, "PDF OCR not yet implemented.");
      throw new Error(
        "PDF OCR is not implemented yet. Please convert the PDF to images first and use recognize()."
      );
    }, "PDF OCR failed.");
  }

  private runRapidOCR(imagePath: string): Promise<PaddleOCRResult> {
    return new Promise((res, rej) => {
      const script = `
import sys
import json
from rapidocr_onnxruntime import RapidOCR

engine = RapidOCR()
result, elapse = engine(sys.argv[1])

output = {"text": "", "boxes": []}
if result:
    for item in result:
        box, text, score = item[0], item[1], float(item[2])
        output["boxes"].append({"box": box, "text": text, "score": score})
        output["text"] += text + "\\n"

print(json.dumps(output))
`;
      const python = existsSync(VENV_PYTHON) ? VENV_PYTHON : "python3";
      const proc = spawn(python, ["-c", script, imagePath], {
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";

      proc.stdout.on("data", (d) => {
        stdout += d.toString();
      });

      proc.stderr.on("data", (d) => {
        stderr += d.toString();
      });

      proc.on("close", (code) => {
        if (code !== 0) {
          rej(new Error(stderr.trim() || `RapidOCR exited with code ${code}`));
          return;
        }
        try {
          const parsed = JSON.parse(stdout);
          res({
            text: parsed.text || "",
            boxes: parsed.boxes || [],
          });
        } catch (e) {
          rej(new Error(`Failed to parse OCR output: ${stdout}`));
        }
      });

      proc.on("error", (err) => {
        rej(new Error(`Failed to start RapidOCR: ${err.message}`));
      });
    });
  }
}
