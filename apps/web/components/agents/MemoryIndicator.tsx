'use client';

import { useEffect, useState } from 'react';
import { syncMemory } from '@/lib/agents/memory-client';
import { Icons } from '../Icons';

type SyncStatus = 'Synced' | 'Syncing...' | 'Offline - saved locally';

export function MemoryIndicator() {
  const [status, setStatus] = useState<SyncStatus>('Synced');

  useEffect(() => {
    async function check() {
      if (!navigator.onLine) {
        setStatus('Offline - saved locally');
        return;
      }
      setStatus('Syncing...');
      try {
        await syncMemory();
        setStatus('Synced');
      } catch {
        setStatus('Offline - saved locally');
      }
    }

    check();

    const handleOnline = () => {
      setStatus('Syncing...');
      syncMemory()
        .then(() => setStatus('Synced'))
        .catch(() => setStatus('Offline - saved locally'));
    };
    const handleOffline = () => setStatus('Offline - saved locally');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const color =
    status === 'Synced'
      ? '#34d399'
      : status === 'Syncing...'
      ? '#fbbf24'
      : '#f87171';

  const Icon =
    status === 'Synced'
      ? Icons.Check
      : status === 'Syncing...'
      ? Icons.RefreshCw
      : Icons.CloudOff;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 12px',
        borderRadius: 20,
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.08)',
        fontSize: 12,
        fontWeight: 500,
        color,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center' }}>
        <Icon />
      </span>
      {status}
    </div>
  );
}
