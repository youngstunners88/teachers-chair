import type { AgentTool, ToolResult, ToolProgress, ProgressCallback } from "./types";

export abstract class BaseTool implements AgentTool {
  abstract name: string;
  abstract description: string;

  protected reportProgress(
    cb: ProgressCallback | undefined,
    stage: string,
    percent: number,
    message?: string
  ) {
    try {
      cb?.({ stage, percent, message });
    } catch {
      // ignore callback errors so the agent never crashes
    }
  }

  protected ok<T>(data: T): ToolResult<T> {
    return { success: true, data };
  }

  protected err(error: string): ToolResult<never> {
    return { success: false, error };
  }

  protected async safeExec<T>(fn: () => Promise<T>, fallbackMessage?: string): Promise<ToolResult<T>> {
    try {
      const data = await fn();
      return this.ok(data);
    } catch (e) {
      const msg = fallbackMessage || (e instanceof Error ? e.message : String(e));
      return this.err(msg);
    }
  }
}
