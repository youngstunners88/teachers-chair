import { openDB, DBSchema, IDBPDatabase } from "idb";
import { v4 as uuidv4 } from "uuid";

export type AgentId = "hermes" | "spacebot";

export type SessionStatus = "active" | "interrupted" | "archived";

export interface VectorClock {
  hermes: number;
  spacebot: number;
}

export interface MessageRecord {
  id: string;
  agentId: AgentId;
  sessionId: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  metadata?: Record<string, unknown>;
  timestamp: number;
  vectorClock: VectorClock;
  synced: boolean;
}

export interface SessionRecord {
  id: string;
  agentId: AgentId;
  teacherId: string;
  status: SessionStatus;
  createdAt: number;
  lastActiveAt: number;
  recoveredAt?: number;
  contextSnapshot?: Record<string, unknown>;
}

export interface ToolOutputRecord {
  id: string;
  agentId: AgentId;
  sessionId: string;
  toolName: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  timestamp: number;
  synced: boolean;
}

export interface PreferenceRecord {
  id: string;
  agentId: AgentId;
  teacherId: string;
  key: string;
  value: unknown;
  updatedAt: number;
  vectorClock: VectorClock;
  synced: boolean;
}

export interface SyncQueueRecord {
  id: string;
  operation: "insert" | "update" | "delete";
  table: "messages" | "sessions" | "toolOutputs" | "preferences";
  payload: unknown;
  attempts: number;
  createdAt: number;
}

interface AgentMemoryDBSchema extends DBSchema {
  messages: {
    key: string;
    value: MessageRecord;
    indexes: {
      bySession: string;
      byAgent: string;
      bySynced: number;
    };
  };
  sessions: {
    key: string;
    value: SessionRecord;
    indexes: {
      byAgentTeacher: string;
      byStatus: string;
    };
  };
  toolOutputs: {
    key: string;
    value: ToolOutputRecord;
    indexes: {
      bySession: string;
      byAgent: string;
      bySynced: number;
    };
  };
  preferences: {
    key: string;
    value: PreferenceRecord;
    indexes: {
      byAgentTeacherKey: string;
      bySynced: number;
    };
  };
  syncQueue: {
    key: string;
    value: SyncQueueRecord;
    indexes: {
      byCreatedAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<AgentMemoryDBSchema>> | null = null;

export function getDB(): Promise<IDBPDatabase<AgentMemoryDBSchema>> {
  if (dbPromise) return dbPromise;

  dbPromise = openDB<AgentMemoryDBSchema>("AgentMemoryDB", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("messages")) {
        const messagesStore = db.createObjectStore("messages", { keyPath: "id" });
        messagesStore.createIndex("bySession", "sessionId", { unique: false });
        messagesStore.createIndex("byAgent", "agentId", { unique: false });
        messagesStore.createIndex("bySynced", "synced", { unique: false });
      }

      if (!db.objectStoreNames.contains("sessions")) {
        const sessionsStore = db.createObjectStore("sessions", { keyPath: "id" });
        sessionsStore.createIndex("byAgentTeacher", ["agentId", "teacherId"], { unique: false });
        sessionsStore.createIndex("byStatus", "status", { unique: false });
      }

      if (!db.objectStoreNames.contains("toolOutputs")) {
        const toolStore = db.createObjectStore("toolOutputs", { keyPath: "id" });
        toolStore.createIndex("bySession", "sessionId", { unique: false });
        toolStore.createIndex("byAgent", "agentId", { unique: false });
        toolStore.createIndex("bySynced", "synced", { unique: false });
      }

      if (!db.objectStoreNames.contains("preferences")) {
        const prefStore = db.createObjectStore("preferences", { keyPath: "id" });
        prefStore.createIndex("byAgentTeacherKey", ["agentId", "teacherId", "key"], { unique: false });
        prefStore.createIndex("bySynced", "synced", { unique: false });
      }

      if (!db.objectStoreNames.contains("syncQueue")) {
        const queueStore = db.createObjectStore("syncQueue", { keyPath: "id" });
        queueStore.createIndex("byCreatedAt", "createdAt", { unique: false });
      }
    },
  }).catch((err) => {
    console.error("[agent-memory] Failed to open IndexedDB:", err);
    throw err;
  });

  return dbPromise;
}

export function generateId(): string {
  return uuidv4();
}

export async function withDB<T>(fn: (db: IDBPDatabase<AgentMemoryDBSchema>) => Promise<T>, fallback: T): Promise<T> {
  try {
    const db = await getDB();
    return await fn(db);
  } catch (err) {
    console.error("[agent-memory] DB operation failed:", err);
    return fallback;
  }
}

export type {
  AgentMemoryDBSchema,
};
