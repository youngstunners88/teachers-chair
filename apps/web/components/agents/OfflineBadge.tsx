'use client';

import { Icons } from '../Icons';

export function OfflineBadge() {
  return (
    <div
      style={{
        padding: '10px 16px',
        background: 'rgba(251, 191, 36, 0.12)',
        borderBottom: '1px solid rgba(251, 191, 36, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Icons.CloudOff />
      <span style={{ fontSize: 13, color: '#fbbf24' }}>
        You are offline. Your messages are saved on this device and will sync when you reconnect.
      </span>
    </div>
  );
}
