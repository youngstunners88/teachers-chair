import { spawn } from "child_process";
import { existsSync } from "fs";
import { resolve } from "path";
import { BaseTool } from "./base-tool";
import type { ToolResult, MarkItDownResult, ProgressCallback } from "./types";

const VENV_ROOT = resolve("/home/teacherchris37/teachers-command-center/.venv");
const MARKITDOWN_BIN = resolve(VENV_ROOT, "bin/markitdown");

export class MarkItDownTool extends BaseTool {
  name = "MarkItDown";
  description = "Converts PDFs, Word, Excel, PowerPoint, images, audio, and HTML to Markdown.";

  async convertFile(
    filePath: string,
    onProgress?: ProgressCallback
  ): Promise<ToolResult<MarkItDownResult>> {
    return this.safeExec(async () => {
      this.reportProgress(onProgress, "validate", 10, "Checking file...");
      const absolutePath = resolve(filePath);
      if (!existsSync(absolutePath)) {
        throw new Error(`File not found: ${absolutePath}`);
      }

      this.reportProgress(onProgress, "convert", 30, "Running markitdown...");
      const markdown = await this.runMarkItDown(absolutePath);

      this.reportProgress(onProgress, "metadata", 90, "Extracting metadata...");
      const metadata = this.extractMetadata(markdown, absolutePath);

      this.reportProgress(onProgress, "done", 100, "Conversion complete.");
      return { markdown, metadata };
    }, "MarkItDown conversion failed.");
  }

  private runMarkItDown(filePath: string): Promise<string> {
    return new Promise((res, rej) => {
      const cmd = existsSync(MARKITDOWN_BIN) ? MARKITDOWN_BIN : "markitdown";
      const proc = spawn(cmd, [filePath], {
        env: {
          ...process.env,
          PATH: `${resolve(VENV_ROOT, "bin")}:${process.env.PATH}`,
        },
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
        if (code !== 0 && !stdout.trim()) {
          rej(new Error(stderr.trim() || `markitdown exited with code ${code}`));
        } else {
          res(stdout);
        }
      });

      proc.on("error", (err) => {
        rej(new Error(`Failed to start markitdown: ${err.message}`));
      });
    });
  }

  private extractMetadata(markdown: string, filePath: string): Record<string, unknown> {
    const metadata: Record<string, unknown> = {
      sourcePath: filePath,
      wordCount: markdown.split(/\s+/).filter(Boolean).length,
      charCount: markdown.length,
    };

    // Try to pull out any YAML frontmatter
    const frontmatterMatch = markdown.match(/^---\n([\s\S]*?)\n---/);
    if (frontmatterMatch) {
      metadata.hasFrontmatter = true;
      const lines = frontmatterMatch[1].split("\n");
      for (const line of lines) {
        const idx = line.indexOf(":");
        if (idx > 0) {
          const key = line.slice(0, idx).trim();
          const val = line.slice(idx + 1).trim();
          metadata[key] = val;
        }
      }
    }

    return metadata;
  }
}
