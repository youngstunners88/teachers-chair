export type {
  AgentId,
  SessionStatus,
  MessageRecord,
  SessionRecord,
  ToolOutputRecord,
  PreferenceRecord,
  SyncQueueRecord,
  VectorClock,
  AgentMemoryDBSchema,
} from "./db";
export { getDB, generateId, withDB } from "./db";

export {
  mergeVectorClocks,
  incrementVectorClock,
  compareVectorClocks,
  resolveConflict,
  isConflict,
} from "./crdt";
export type { ConflictRecord, CRDTTimestamped } from "./crdt";

export { AgentMemoryStore } from "./store";

export { MemorySyncEngine } from "./sync";
export type { SyncEngineOptions } from "./sync";

export {
  recoverSession,
  resumeSession,
  archiveSession,
  autoRecoverAndResume,
} from "./recovery";
export type { RecoveredSession } from "./recovery";

export {
  DEFAULT_HEARTBEAT,
  FAST_HEARTBEAT,
  CONSERVATIVE_HEARTBEAT,
  getHeartbeatConfig,
} from "./config";
export type { AgentHeartbeatConfig } from "./config";
