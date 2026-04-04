import { SupabaseClient } from "@supabase/supabase-js";
import { AgentMemoryStore } from "./store";
import { resolveConflict } from "./crdt";
import { MessageRecord, SessionRecord, ToolOutputRecord, PreferenceRecord, SyncQueueRecord, getDB } from "./db";

export interface SyncEngineOptions {
  store: AgentMemoryStore;
  supabase: SupabaseClient;
  agentId?: "hermes" | "spacebot";
}

export class MemorySyncEngine {
  private store: AgentMemoryStore;
  private supabase: SupabaseClient;
  private agentId?: "hermes" | "spacebot";

  constructor(options: SyncEngineOptions) {
    this.store = options.store;
    this.supabase = options.supabase;
    this.agentId = options.agentId;
  }

  isOnline(): boolean {
    if (typeof navigator === "undefined") return true;
    return navigator.onLine;
  }

  async push(): Promise<{ pushed: number; errors: number }> {
    if (!this.isOnline()) {
      return { pushed: 0, errors: 0 };
    }

    const operations = await this.store.getPendingSyncOperations(50);
    if (operations.length === 0) {
      return { pushed: 0, errors: 0 };
    }

    let pushed = 0;
    let errors = 0;
    const syncedIds: string[] = [];

    for (const op of operations) {
      try {
        const success = await this.pushOperation(op);
        if (success) {
          syncedIds.push(op.id);
          pushed++;
        } else {
          errors++;
        }
      } catch (err) {
        console.error("[agent-memory] Push operation failed:", err);
        errors++;
      }
    }

    if (syncedIds.length > 0) {
      await this.store.markSynced(syncedIds);
    }

    return { pushed, errors };
  }

  private async pushOperation(op: SyncQueueRecord): Promise<boolean> {
    const tableMap: Record<string, string> = {
      messages: "agent_messages",
      sessions: "agent_sessions",
      toolOutputs: "agent_tool_outputs",
      preferences: "agent_preferences",
    };

    const supabaseTable = tableMap[op.table];
    if (!supabaseTable) return false;

    const { error } = await this.supabase
      .from(supabaseTable)
      .upsert(op.payload, { onConflict: "id" });

    return !error;
  }

  async pull(): Promise<{ pulled: number; conflicts: number }> {
    if (!this.isOnline()) {
      return { pulled: 0, conflicts: 0 };
    }

    let pulled = 0;
    let conflicts = 0;

    try {
      const messagesResult = await this.pullTable(
        "agent_messages",
        "messages"
      );
      pulled += messagesResult.pulled;
      conflicts += messagesResult.conflicts;

      const sessionsResult = await this.pullTable(
        "agent_sessions",
        "sessions"
      );
      pulled += sessionsResult.pulled;
      conflicts += sessionsResult.conflicts;

      const toolsResult = await this.pullTable(
        "agent_tool_outputs",
        "toolOutputs"
      );
      pulled += toolsResult.pulled;
      conflicts += toolsResult.conflicts;

      const prefsResult = await this.pullTable(
        "agent_preferences",
        "preferences"
      );
      pulled += prefsResult.pulled;
      conflicts += prefsResult.conflicts;
    } catch (err) {
      console.error("[agent-memory] Pull failed:", err);
    }

    return { pulled, conflicts };
  }

  private async pullTable(
    supabaseTable: string,
    localStoreName: "messages" | "sessions" | "toolOutputs" | "preferences"
  ): Promise<{ pulled: number; conflicts: number }> {
    const { data, error } = await this.supabase
      .from(supabaseTable)
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(200);

    if (error || !data || data.length === 0) {
      return { pulled: 0, conflicts: 0 };
    }

    let pulled = 0;
    let conflicts = 0;

    const db = await getDB();

    for (const remote of data as any[]) {
      try {
        const local = await db.get(localStoreName, remote.id);
        if (!local) {
          await db.put(localStoreName, { ...remote, synced: true } as any);
          pulled++;
        } else if ((local as any).vectorClock && (remote as any).vectorClock) {
          const winner = resolveConflict(local as any, remote as any);
          if (winner === remote) {
            await db.put(localStoreName, { ...remote, synced: true });
            pulled++;
          }
        } else {
          // No vector clock (e.g. sessions, toolOutputs) - last-write-wins by timestamp
          const localTs = (local as any).timestamp || (local as any).updatedAt || (local as any).createdAt || 0;
          const remoteTs = remote.timestamp || remote.updatedAt || remote.createdAt || 0;
          if (remoteTs > localTs) {
            await db.put(localStoreName, { ...remote, synced: true });
            pulled++;
          }
        }
      } catch (err) {
        console.error("[agent-memory] Pull resolution failed for record:", remote.id, err);
        conflicts++;
      }
    }

    return { pulled, conflicts };
  }

  async sync(): Promise<{ pushed: number; pulled: number; errors: number; conflicts: number }> {
    if (!this.isOnline()) {
      return { pushed: 0, pulled: 0, errors: 0, conflicts: 0 };
    }

    const pushResult = await this.push();
    const pullResult = await this.pull();

    return {
      pushed: pushResult.pushed,
      pulled: pullResult.pulled,
      errors: pushResult.errors,
      conflicts: pullResult.conflicts,
    };
  }
}
