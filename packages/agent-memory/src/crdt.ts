import { VectorClock } from "./db";

export interface ConflictRecord<T> {
  local: T;
  remote: T;
}

export interface CRDTTimestamped {
  vectorClock: VectorClock;
  timestamp: number;
}

/**
 * Merge two vector clocks for our two agents (hermes, spacebot).
 * Returns a new vector clock with the max of each counter.
 */
export function mergeVectorClocks(a: VectorClock, b: VectorClock): VectorClock {
  return {
    hermes: Math.max(a.hermes || 0, b.hermes || 0),
    spacebot: Math.max(a.spacebot || 0, b.spacebot || 0),
  };
}

/**
 * Increment the vector clock for a given agent.
 */
export function incrementVectorClock(clock: VectorClock, agentId: "hermes" | "spacebot"): VectorClock {
  return {
    ...clock,
    [agentId]: (clock[agentId] || 0) + 1,
  };
}

/**
 * Compare two vector clocks.
 * Returns:
 *  -1  if a < b (a happened before b)
 *   1  if a > b (b happened before a)
 *   0  if concurrent / incomparable
 */
export function compareVectorClocks(a: VectorClock, b: VectorClock): -1 | 0 | 1 {
  const aHermes = a.hermes || 0;
  const aSpacebot = a.spacebot || 0;
  const bHermes = b.hermes || 0;
  const bSpacebot = b.spacebot || 0;

  const aGreaterOrEqual = aHermes >= bHermes && aSpacebot >= bSpacebot;
  const bGreaterOrEqual = bHermes >= aHermes && bSpacebot >= aSpacebot;

  if (aGreaterOrEqual && bGreaterOrEqual) {
    return 0; // equal
  }
  if (aGreaterOrEqual) {
    return 1; // a is newer
  }
  if (bGreaterOrEqual) {
    return -1; // b is newer
  }
  return 0; // concurrent / conflict
}

/**
 * Resolve a conflict between local and remote records.
 * Returns the winning record based on vector clock comparison,
 * with timestamp as a tiebreaker (last-write-wins).
 */
export function resolveConflict<T extends CRDTTimestamped>(
  local: T,
  remote: T
): T {
  const comparison = compareVectorClocks(local.vectorClock, remote.vectorClock);

  if (comparison === 1) {
    return local;
  }
  if (comparison === -1) {
    return remote;
  }

  // Concurrent or equal: fall back to last-write-wins via timestamp
  return local.timestamp >= remote.timestamp ? local : remote;
}

/**
 * Check if two records are in conflict (concurrent updates).
 */
export function isConflict<T extends CRDTTimestamped>(local: T, remote: T): boolean {
  return compareVectorClocks(local.vectorClock, remote.vectorClock) === 0 && local.timestamp !== remote.timestamp;
}
