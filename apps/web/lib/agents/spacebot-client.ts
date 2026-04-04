/**
 * Client-side functions for SpaceBot
 */

export async function sendMessage(sessionId: string, message: string) {
  const res = await fetch('/api/agents/spacebot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send message');
  }

  return res.json();
}

export async function getBuildQueue(teacherId: string) {
  const res = await fetch(`/api/agents/spacebot/queue?teacherId=${encodeURIComponent(teacherId)}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to get build queue');
  }

  return res.json();
}
