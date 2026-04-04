'use client';

import { AgentSelector } from '@/components/agents/AgentSelector';

export default function AgentsPage() {
  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: 'white', marginBottom: 8 }}>
          Your AI Assistants
        </h1>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)' }}>
          Choose who you would like to help you today.
        </p>
      </div>

      <AgentSelector />

      <div
        style={{
          marginTop: 32,
          padding: 20,
          background: 'rgba(139, 92, 246, 0.08)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 16,
        }}
      >
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', margin: 0 }}>
          <strong style={{ color: '#a78bfa' }}>Tip:</strong> Both assistants work offline.
          Your messages are saved on this device and will sync when you are back online.
        </p>
      </div>
    </div>
  );
}
