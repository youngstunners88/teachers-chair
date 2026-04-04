/**
 * Agent Heartbeat & Optimization Configuration
 * Tuned for South African teachers on unreliable internet (load shedding)
 */

export interface AgentHeartbeatConfig {
  // Sync engine
  sync: {
    intervalMs: number;           // Background sync interval
    retryIntervalMs: number;      // Retry after failure
    maxRetries: number;           // Max retry attempts per operation
    batchSize: number;            // Operations per sync batch
    heartbeatIntervalMs: number;  // Agent "alive" ping interval
  };

  // Memory / session recovery
  memory: {
    autoRecoverOnLoad: boolean;   // Automatically restore last session
    recoveryTimeoutMs: number;    // Max time to wait for recovery
    archiveAfterInactiveMs: number; // Auto-archive after inactivity
    checkpointIntervalMs: number; // Save checkpoint every N ms
  };

  // Voice recognition
  voice: {
    recognitionTimeoutMs: number; // Max time to keep mic open
    partialResultsIntervalMs: number; // How often to emit partial transcripts
    silenceTimeoutMs: number;     // Stop listening after silence
    maxAlternatives: number;      // Speech recognition alternatives
  };

  // Offline resilience
  offline: {
    queueMaxSize: number;         // Max pending operations before warning
    connectivityCheckIntervalMs: number; // How often to check navigator.onLine
    lowBandwidthModeThreshold: number; // KB/s threshold
  };

  // Tool execution
  tools: {
    defaultTimeoutMs: number;     // Default tool execution timeout
    longRunningTimeoutMs: number; // For video generation, etc.
    cleanupIntervalMs: number;    // How often to clean temp files
  };
}

/**
 * Default heartbeat settings optimized for SA conditions:
 * - Frequent sync attempts (30s) to catch brief connectivity windows
 * - Fast retry (5s) after failures
 * - Short voice timeout (10s) to prevent battery drain
 * - Generous queue size (500) for long offline periods
 */
export const DEFAULT_HEARTBEAT: AgentHeartbeatConfig = {
  sync: {
    intervalMs: 30_000,      // 30 seconds
    retryIntervalMs: 5_000,  // 5 seconds
    maxRetries: 10,
    batchSize: 25,
    heartbeatIntervalMs: 15_000, // 15 seconds
  },
  memory: {
    autoRecoverOnLoad: true,
    recoveryTimeoutMs: 3_000,
    archiveAfterInactiveMs: 1000 * 60 * 60 * 24 * 7, // 7 days
    checkpointIntervalMs: 10_000, // 10 seconds
  },
  voice: {
    recognitionTimeoutMs: 10_000, // 10 seconds max per utterance
    partialResultsIntervalMs: 300,
    silenceTimeoutMs: 2_000,      // Stop after 2s silence
    maxAlternatives: 1,
  },
  offline: {
    queueMaxSize: 500,
    connectivityCheckIntervalMs: 5_000,
    lowBandwidthModeThreshold: 50, // 50 KB/s
  },
  tools: {
    defaultTimeoutMs: 30_000,
    longRunningTimeoutMs: 300_000, // 5 minutes for video/TTS
    cleanupIntervalMs: 60_000,
  },
};

/**
 * Aggressive mode for teachers with better connectivity
 */
export const FAST_HEARTBEAT: AgentHeartbeatConfig = {
  ...DEFAULT_HEARTBEAT,
  sync: {
    ...DEFAULT_HEARTBEAT.sync,
    intervalMs: 10_000,
    retryIntervalMs: 2_000,
    heartbeatIntervalMs: 5_000,
  },
  voice: {
    ...DEFAULT_HEARTBEAT.voice,
    recognitionTimeoutMs: 15_000,
    silenceTimeoutMs: 1_500,
  },
};

/**
 * Conservative mode for very poor connectivity / frequent load shedding
 */
export const CONSERVATIVE_HEARTBEAT: AgentHeartbeatConfig = {
  ...DEFAULT_HEARTBEAT,
  sync: {
    ...DEFAULT_HEARTBEAT.sync,
    intervalMs: 60_000,
    retryIntervalMs: 15_000,
    batchSize: 50, // Bigger batches = fewer trips
    heartbeatIntervalMs: 30_000,
  },
  voice: {
    ...DEFAULT_HEARTBEAT.voice,
    recognitionTimeoutMs: 8_000,
    silenceTimeoutMs: 3_000,
  },
  offline: {
    ...DEFAULT_HEARTBEAT.offline,
    queueMaxSize: 2000,
  },
};

export function getHeartbeatConfig(mode: 'default' | 'fast' | 'conservative' = 'default'): AgentHeartbeatConfig {
  switch (mode) {
    case 'fast':
      return FAST_HEARTBEAT;
    case 'conservative':
      return CONSERVATIVE_HEARTBEAT;
    default:
      return DEFAULT_HEARTBEAT;
  }
}
