import {
  AgentId,
  MessageRecord,
  SessionRecord,
  SessionStatus,
  ToolOutputRecord,
  PreferenceRecord,
  SyncQueueRecord,
  VectorClock,
  withDB,
  generateId,
} from "./db";
import { mergeVectorClocks } from "./crdt";

export class AgentMemoryStore {
  private async getNextClock(agentId: AgentId): Promise<VectorClock> {
    // For simplicity in this 2-agent system, we use a timestamp-derived
    // monotonic clock per agent. This gives us last-write-wins semantics
    // with natural causality tracking for each agent's edits.
    const now = Date.now();
    return agentId === "hermes"
      ? { hermes: now, spacebot: 0 }
      : { hermes: 0, spacebot: now };
  }

  async createSession(
    agentId: AgentId,
    teacherId: string,
    context?: Record<string, unknown>
  ): Promise<SessionRecord | null> {
    const now = Date.now();
    const session: SessionRecord = {
      id: generateId(),
      agentId,
      teacherId,
      status: "active",
      createdAt: now,
      lastActiveAt: now,
      contextSnapshot: context,
    };

    return withDB(async (db) => {
      await db.put("sessions", session);
      return session;
    }, null);
  }

  async getSession(sessionId: string): Promise<SessionRecord | null> {
    return withDB(async (db) => {
      return (await db.get("sessions", sessionId)) || null;
    }, null);
  }

  async updateSession(
    sessionId: string,
    updates: Partial<Omit<SessionRecord, "id">>
  ): Promise<SessionRecord | null> {
    return withDB(async (db) => {
      const existing = await db.get("sessions", sessionId);
      if (!existing) return null;

      const updated: SessionRecord = {
        ...existing,
        ...updates,
        id: sessionId,
        lastActiveAt: Date.now(),
      };
      await db.put("sessions", updated);

      await db.add("syncQueue", {
        id: generateId(),
        operation: "update",
        table: "sessions",
        payload: updated,
        attempts: 0,
        createdAt: Date.now(),
      });

      return updated;
    }, null);
  }

  async addMessage(
    sessionId: string,
    message: Omit<MessageRecord, "id" | "sessionId" | "timestamp" | "vectorClock" | "synced">
  ): Promise<MessageRecord | null> {
    return withDB(async (db) => {
      const session = await db.get("sessions", sessionId);
      if (!session) return null;

      const clock = await this.getNextClock(message.agentId);
      const record: MessageRecord = {
        ...message,
        id: generateId(),
        sessionId,
        timestamp: Date.now(),
        vectorClock: clock,
        synced: false,
      };

      await db.put("messages", record);
      await db.put("sessions", { ...session, lastActiveAt: Date.now() });

      await db.add("syncQueue", {
        id: generateId(),
        operation: "insert",
        table: "messages",
        payload: record,
        attempts: 0,
        createdAt: Date.now(),
      });

      return record;
    }, null);
  }

  async getMessages(sessionId: string, limit?: number): Promise<MessageRecord[]> {
    return withDB(async (db) => {
      const tx = db.transaction("messages", "readonly");
      const index = tx.store.index("bySession");
      let cursor = await index.openCursor(sessionId);
      const results: MessageRecord[] = [];

      while (cursor) {
        results.push(cursor.value);
        if (limit && results.length >= limit) break;
        cursor = await cursor.continue();
      }

      // Sort by timestamp ascending for conversation order
      results.sort((a, b) => a.timestamp - b.timestamp);
      return results;
    }, []);
  }

  async addToolOutput(
    sessionId: string,
    toolName: string,
    input: Record<string, unknown>,
    output?: Record<string, unknown>,
    error?: string,
    agentId?: AgentId
  ): Promise<ToolOutputRecord | null> {
    return withDB(async (db) => {
      const session = await db.get("sessions", sessionId);
      if (!session) return null;

      const resolvedAgentId = agentId || session.agentId;
      const record: ToolOutputRecord = {
        id: generateId(),
        agentId: resolvedAgentId,
        sessionId,
        toolName,
        input,
        output,
        error,
        timestamp: Date.now(),
        synced: false,
      };

      await db.put("toolOutputs", record);
      await db.put("sessions", { ...session, lastActiveAt: Date.now() });

      await db.add("syncQueue", {
        id: generateId(),
        operation: "insert",
        table: "toolOutputs",
        payload: record,
        attempts: 0,
        createdAt: Date.now(),
      });

      return record;
    }, null);
  }

  async getToolOutputs(sessionId: string): Promise<ToolOutputRecord[]> {
    return withDB(async (db) => {
      const tx = db.transaction("toolOutputs", "readonly");
      const index = tx.store.index("bySession");
      let cursor = await index.openCursor(sessionId);
      const results: ToolOutputRecord[] = [];

      while (cursor) {
        results.push(cursor.value);
        cursor = await cursor.continue();
      }

      results.sort((a, b) => a.timestamp - b.timestamp);
      return results;
    }, []);
  }

  async setPreference(
    agentId: AgentId,
    teacherId: string,
    key: string,
    value: unknown
  ): Promise<PreferenceRecord | null> {
    return withDB(async (db) => {
      const tx = db.transaction("preferences", "readwrite");
      const index = tx.store.index("byAgentTeacherKey");
      let cursor = await index.openCursor(IDBKeyRange.only([agentId, teacherId, key]));
      let existing: PreferenceRecord | undefined;

      while (cursor) {
        existing = cursor.value;
        break;
      }

      const clock = await this.getNextClock(agentId);
      const now = Date.now();

      const record: PreferenceRecord = {
        id: existing ? existing.id : generateId(),
        agentId,
        teacherId,
        key,
        value,
        updatedAt: now,
        vectorClock: existing
          ? mergeVectorClocks(existing.vectorClock, clock)
          : clock,
        synced: false,
      };

      await tx.store.put(record);
      await tx.done;

      const queueTx = db.transaction("syncQueue", "readwrite");
      await queueTx.store.add({
        id: generateId(),
        operation: existing ? "update" : "insert",
        table: "preferences",
        payload: record,
        attempts: 0,
        createdAt: now,
      });
      await queueTx.done;

      return record;
    }, null);
  }

  async getPreference(
    agentId: AgentId,
    teacherId: string,
    key: string
  ): Promise<PreferenceRecord | null> {
    return withDB(async (db) => {
      const tx = db.transaction("preferences", "readonly");
      const index = tx.store.index("byAgentTeacherKey");
      let cursor = await index.openCursor(IDBKeyRange.only([agentId, teacherId, key]));

      while (cursor) {
        return cursor.value;
      }
      return null;
    }, null);
  }

  async queueSyncOperation(
    operation: SyncQueueRecord["operation"],
    table: SyncQueueRecord["table"],
    payload: unknown
  ): Promise<SyncQueueRecord | null> {
    const record: SyncQueueRecord = {
      id: generateId(),
      operation,
      table,
      payload,
      attempts: 0,
      createdAt: Date.now(),
    };

    return withDB(async (db) => {
      await db.add("syncQueue", record);
      return record;
    }, null);
  }

  async getPendingSyncOperations(limit = 100): Promise<SyncQueueRecord[]> {
    return withDB(async (db) => {
      const tx = db.transaction("syncQueue", "readonly");
      const index = tx.store.index("byCreatedAt");
      let cursor = await index.openCursor();
      const results: SyncQueueRecord[] = [];

      while (cursor) {
        results.push(cursor.value);
        if (results.length >= limit) break;
        cursor = await cursor.continue();
      }

      return results;
    }, []);
  }

  async markSynced(operationIds: string[]): Promise<void> {
    return withDB(async (db) => {
      const tx = db.transaction("syncQueue", "readwrite");
      for (const id of operationIds) {
        await tx.store.delete(id);
      }
      await tx.done;
    }, undefined);
  }

  async recoverLatestSession(
    agentId: AgentId,
    teacherId: string
  ): Promise<SessionRecord | null> {
    return withDB(async (db) => {
      const tx = db.transaction("sessions", "readonly");
      const index = tx.store.index("byAgentTeacher");
      let cursor = await index.openCursor(IDBKeyRange.only([agentId, teacherId]));
      let best: SessionRecord | null = null;

      while (cursor) {
        const session = cursor.value;
        if (session.status !== "archived") {
          if (!best || session.lastActiveAt > best.lastActiveAt) {
            best = session;
          }
        }
        cursor = await cursor.continue();
      }

      return best;
    }, null);
  }
}
