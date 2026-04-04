'use client';

import { useRouter } from 'next/navigation';

interface VoiceResponseToastProps {
  responseText: string;
  route?: string;
  params?: Record<string, string>;
  onClose?: () => void;
  visible: boolean;
}

export function VoiceResponseToast({ responseText, route, params, onClose, visible }: VoiceResponseToastProps) {
  const router = useRouter();

  if (!visible) return null;

  const handleShowMe = () => {
    if (route) {
      const url = params
        ? `${route}?${new URLSearchParams(params).toString()}`
        : route;
      router.push(url);
    }
    onClose?.();
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 100,
        right: 24,
        zIndex: 9999,
        maxWidth: 360,
        padding: '16px 20px',
        background: 'rgba(18, 18, 26, 0.95)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: 16,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(139, 92, 246, 0.15)',
        animation: 'slideInUp 0.3s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.2))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#a78bfa',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 14, color: 'white', lineHeight: 1.5 }}>{responseText}</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            {route && (
              <button
                onClick={handleShowMe}
                style={{
                  padding: '8px 16px',
                  background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                  border: 'none',
                  borderRadius: 10,
                  color: 'white',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                Show me
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 10,
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
