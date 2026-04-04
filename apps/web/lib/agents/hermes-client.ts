/**
 * Client-side functions for talking to Hermes API
 */

export async function sendMessage(sessionId: string, message: string) {
  const res = await fetch('/api/agents/hermes', {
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

export async function getSession(teacherId: string) {
  const res = await fetch(`/api/agents/hermes/session?teacherId=${encodeURIComponent(teacherId)}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to get session');
  }

  return res.json();
}
