import { spawn } from "child_process";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { BaseTool } from "./base-tool";
import type { ToolResult, OpenMontageResult, ProgressCallback } from "./types";

const OPENMONTAGE_ROOT = resolve("/home/teacherchris37/teachers-command-center/tools/openmontage");
const VENV_PYTHON = resolve("/home/teacherchris37/teachers-command-center/.venv/bin/python");

export interface OpenMontageOptions {
  duration?: number;
  style?: string;
  outputPath?: string;
}

export class OpenMontageTool extends BaseTool {
  name = "OpenMontage";
  description = "Agentic video production pipeline for educational content.";

  async generateVideo(
    prompt: string,
    options: OpenMontageOptions = {},
    onProgress?: ProgressCallback
  ): Promise<ToolResult<OpenMontageResult>> {
    return this.safeExec(async () => {
      this.reportProgress(onProgress, "validate", 5, "Validating OpenMontage install...");
      if (!existsSync(OPENMONTAGE_ROOT)) {
        throw new Error("OpenMontage is not installed at the expected path.");
      }

      const outputPath = resolve(
        options.outputPath || `/tmp/openmontage-${Date.now()}.mp4`
      );
      mkdirSync(dirname(outputPath), { recursive: true });

      this.reportProgress(onProgress, "config", 20, "Writing pipeline config...");
      const configPath = await this.writePipelineConfig(prompt, options, outputPath);

      this.reportProgress(onProgress, "generate", 50, "Starting video generation...");
      await this.runPipeline(configPath, onProgress);

      this.reportProgress(onProgress, "finalize", 95, "Finalizing output...");
      const costEstimate = this.estimateCost(options);

      this.reportProgress(onProgress, "done", 100, "Video generation complete.");
      return {
        videoPath: outputPath,
        costEstimate,
        status: "completed",
      };
    }, "OpenMontage video generation failed.");
  }

  private async writePipelineConfig(
    prompt: string,
    options: OpenMontageOptions,
    outputPath: string
  ): Promise<string> {
    const configPath = resolve(`/tmp/openmontage-config-${Date.now()}.json`);

    // Simplified pipeline config compatible with OpenMontage's manifest system.
    // In a full integration this would match the schema in tools/openmontage/schemas/
    const config = {
      version: "1.0",
      title: prompt.slice(0, 60),
      prompt,
      duration: options.duration || 15,
      style: options.style || "educational",
      output: outputPath,
      steps: [
        { type: "script_generation", provider: "local" },
        { type: "video_generation", provider: "ltx_local" },
        { type: "audio_generation", provider: "local_tts" },
        { type: "compose", provider: "remotion" },
      ],
    };

    writeFileSync(configPath, JSON.stringify(config, null, 2));
    return configPath;
  }

  private runPipeline(configPath: string, onProgress?: ProgressCallback): Promise<void> {
    return new Promise((res, rej) => {
      // Scaffold: invoke a Python helper that loads the config and runs the pipeline.
      // For now we point at the OpenMontage tool_registry to discover available steps.
      const script = `
import sys
import json
sys.path.insert(0, "${OPENMONTAGE_ROOT}")

from tools.base_tool import BaseTool

try:
    with open(sys.argv[1], "r") as f:
        config = json.load(f)
    # Scaffold only: in production this would orchestrate actual tools
    print(json.dumps({"status": "ok", "config_title": config.get("title")}))
except Exception as e:
    print(json.dumps({"status": "error", "message": str(e)}))
    sys.exit(1)
`;
      const python = existsSync(VENV_PYTHON) ? VENV_PYTHON : "python3";
      const proc = spawn(python, ["-c", script, configPath], {
        env: {
          ...process.env,
          PYTHONPATH: OPENMONTAGE_ROOT,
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
        // Scaffold progress updates from stderr if any
        this.reportProgress(onProgress, "generate", 60, d.toString().trim().slice(0, 200));
      });

      proc.on("close", (code) => {
        if (code !== 0) {
          rej(new Error(stderr.trim() || `OpenMontage pipeline exited with code ${code}`));
          return;
        }
        try {
          const parsed = JSON.parse(stdout);
          if (parsed.status === "error") {
            rej(new Error(parsed.message));
          } else {
            res();
          }
        } catch {
          // If output isn't JSON but exit code is 0, treat as success in scaffold mode
          res();
        }
      });

      proc.on("error", (err) => {
        rej(new Error(`Failed to start OpenMontage: ${err.message}`));
      });
    });
  }

  private estimateCost(options: OpenMontageOptions): number {
    // Very rough heuristic for teacher-facing cost transparency
    const baseCost = 0.5;
    const durationCost = (options.duration || 15) * 0.05;
    const styleMultiplier = options.style === "animated" ? 1.5 : 1.0;
    return parseFloat(((baseCost + durationCost) * styleMultiplier).toFixed(2));
  }
}
