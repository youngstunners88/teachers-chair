import { AgentId, SessionRecord, MessageRecord, ToolOutputRecord } from "./db";
import { AgentMemoryStore } from "./store";

export interface RecoveredSession {
  session: SessionRecord;
  messages: MessageRecord[];
  toolOutputs: ToolOutputRecord[];
}

/**
 * Finds the latest interrupted session for a given agent and teacher,
 * and returns it together with all messages and tool outputs.
 * Returns null if no recoverable session is found.
 */
export async function recoverSession(
  store: AgentMemoryStore,
  agentId: AgentId,
  teacherId: string
): Promise<RecoveredSession | null> {
  try {
    const session = await store.recoverLatestSession(agentId, teacherId);
    if (!session) return null;

    const [messages, toolOutputs] = await Promise.all([
      store.getMessages(session.id),
      store.getToolOutputs(session.id),
    ]);

    return {
      session,
      messages,
      toolOutputs,
    };
  } catch (err) {
    console.error("[agent-memory] recoverSession failed:", err);
    return null;
  }
}

/**
 * Marks a session as active and updates its recoveredAt timestamp.
 * Call this when the user/agent resumes working in the session.
 */
export async function resumeSession(
  store: AgentMemoryStore,
  sessionId: string
): Promise<SessionRecord | null> {
  try {
    const updated = await store.updateSession(sessionId, {
      status: "active",
      recoveredAt: Date.now(),
    });
    return updated;
  } catch (err) {
    console.error("[agent-memory] resumeSession failed:", err);
    return null;
  }
}

/**
 * Marks a session as archived (complete).
 * Call this when the session is definitively finished.
 */
export async function archiveSession(
  store: AgentMemoryStore,
  sessionId: string
): Promise<SessionRecord | null> {
  try {
    const updated = await store.updateSession(sessionId, {
      status: "archived",
    });
    return updated;
  } catch (err) {
    console.error("[agent-memory] archiveSession failed:", err);
    return null;
  }
}

/**
 * Auto-recovery helper: attempts to recover the latest session and
 * automatically resumes it if found. Returns the recovered data.
 */
export async function autoRecoverAndResume(
  store: AgentMemoryStore,
  agentId: AgentId,
  teacherId: string
): Promise<RecoveredSession | null> {
  const recovered = await recoverSession(store, agentId, teacherId);
  if (!recovered) return null;

  await resumeSession(store, recovered.session.id);
  return recovered;
}
