'use client';

import { useState, useRef, useEffect } from 'react';
import { Icons } from '../Icons';
import { MemoryIndicator } from './MemoryIndicator';
import { OfflineBadge } from './OfflineBadge';
import { VoiceRecognizer } from '@teacher-platform/agent-voice';

type Message = {
  id: string;
  role: 'user' | 'agent';
  text: string;
  createdAt: number;
};

type BuildRequest = {
  id: string;
  title: string;
  status: 'pending' | 'in-progress' | 'done' | 'failed';
  updatedAt: string;
};

const quickActions = [
  'Build a tracker',
  'Connect a tool',
  'Create automation',
  'Scan a document',
];

interface SpaceBotBuilderProps {
  messages: Message[];
  buildQueue: BuildRequest[];
  activeTab: 'chat' | 'requests';
  onTabChange: (tab: 'chat' | 'requests') => void;
  onSend: (text: string) => void;
  isLoading: boolean;
  isOffline: boolean;
  sessionRecovered: boolean;
}

export function SpaceBotBuilder({
  messages,
  buildQueue,
  activeTab,
  onTabChange,
  onSend,
  isLoading,
  isOffline,
  sessionRecovered,
}: SpaceBotBuilderProps) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognizerRef = useRef<VoiceRecognizer | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && VoiceRecognizer.isSupported()) {
      recognizerRef.current = new VoiceRecognizer();
      recognizerRef.current.onResult((result) => {
        if (result.success && result.data?.transcript.trim()) {
          onSend(result.data.transcript.trim());
        }
        setIsListening(false);
        setVoiceError('');
      });
      recognizerRef.current.onError((err) => {
        setVoiceError(err.error || 'Voice input failed. Please try again.');
        setIsListening(false);
      });
    }
    return () => {
      recognizerRef.current?.stop();
    };
  }, [onSend]);

  useEffect(() => {
    if (scrollRef.current && activeTab === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput('');
  };

  const statusColor: Record<BuildRequest['status'], string> = {
    pending: '#fbbf24',
    'in-progress': '#8b5cf6',
    done: '#10b981',
    failed: '#ef4444',
  };

  const statusLabel: Record<BuildRequest['status'], string> = {
    pending: 'Waiting',
    'in-progress': 'Building',
    done: 'Done',
    failed: 'Issue',
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20,
        overflow: 'hidden',
      }}
    >
      {sessionRecovered && (
        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(16, 185, 129, 0.12)',
            borderBottom: '1px solid rgba(16, 185, 129, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Icons.Check />
          <span style={{ fontSize: 13, color: '#34d399' }}>
            Memory restored — your previous chat was saved.
          </span>
        </div>
      )}

      {isOffline && <OfflineBadge />}

      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '12px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <button
          onClick={() => onTabChange('chat')}
          className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
        >
          Chat
        </button>
        <button
          onClick={() => onTabChange('requests')}
          className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
        >
          My Requests
        </button>
      </div>

      {activeTab === 'chat' && (
        <>
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', margin: 'auto', color: 'rgba(255,255,255,0.5)' }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 18,
                    background: 'rgba(6, 182, 212, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#06b6d4',
                    margin: '0 auto 16px',
                  }}
                >
                  <Icons.Wrench />
                </div>
                <p style={{ fontSize: 16, marginBottom: 4 }}>What shall we build today?</p>
                <p style={{ fontSize: 13 }}>Type a message or pick a quick action below.</p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  gap: 12,
                }}
              >
                {msg.role === 'agent' && (
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'rgba(6, 182, 212, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#06b6d4',
                      flexShrink: 0,
                    }}
                  >
                    <Icons.Wrench />
                  </div>
                )}
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '14px 18px',
                    borderRadius: 16,
                    background:
                      msg.role === 'user'
                        ? 'linear-gradient(135deg, #06b6d4, #8b5cf6)'
                        : 'rgba(255,255,255,0.06)',
                    color: 'white',
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: 'rgba(6, 182, 212, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#06b6d4',
                    flexShrink: 0,
                  }}
                >
                  <Icons.Wrench />
                </div>
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 16,
                    background: 'rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.5)',
                      animation: 'pulse 1.4s infinite',
                    }}
                  />
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.5)',
                      animation: 'pulse 1.4s infinite 0.2s',
                    }}
                  />
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.5)',
                      animation: 'pulse 1.4s infinite 0.4s',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: '16px 20px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {quickActions.map((action) => (
                <button
                  key={action}
                  onClick={() => onSend(action)}
                  disabled={isLoading}
                  style={{
                    padding: '8px 14px',
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'rgba(255,255,255,0.8)',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 20,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(6, 182, 212, 0.15)';
                    e.currentTarget.style.borderColor = 'rgba(6, 182, 212, 0.3)';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.color = 'rgba(255,255,255,0.8)';
                  }}
                >
                  {action}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? 'Listening...' : 'Type your message or tap the mic...'}
                className="input"
                disabled={isLoading || isListening}
                style={{ flex: 1 }}
              />
              {VoiceRecognizer.isSupported() && (
                <button
                  type="button"
                  onClick={() => {
                    if (isListening) {
                      recognizerRef.current?.stop();
                      setIsListening(false);
                    } else {
                      setVoiceError('');
                      recognizerRef.current?.start('en-ZA');
                      setIsListening(true);
                    }
                  }}
                  disabled={isLoading}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: 'none',
                    background: isListening ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.08)',
                    color: isListening ? '#fca5a5' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title={isListening ? 'Stop listening' : 'Speak your message'}
                >
                  <Icons.Mic />
                </button>
              )}
              <button
                type="submit"
                disabled={!input.trim() || isLoading || isListening}
                className="btn-gradient"
                style={{
                  padding: '12px 18px',
                  borderRadius: 12,
                  opacity: !input.trim() || isLoading || isListening ? 0.6 : 1,
                  background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                }}
              >
                <Icons.Send />
              </button>
            </form>

            {voiceError && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#fca5a5' }}>{voiceError}</div>
            )}

            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <MemoryIndicator />
            </div>
          </div>
        </>
      )}

      {activeTab === 'requests' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {buildQueue.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: 60, color: 'rgba(255,255,255,0.5)' }}>
              <div style={{ width: 48, height: 48, margin: '0 auto 16px', opacity: 0.6, color: 'inherit' }}>
                <Icons.Wrench />
              </div>
              <p style={{ fontSize: 16, marginBottom: 4 }}>No requests yet</p>
              <p style={{ fontSize: 13 }}>Switch to Chat and ask SpaceBot to build something for you.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {buildQueue.map((req) => (
                <div
                  key={req.id}
                  style={{
                    padding: 16,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 4 }}>
                      {req.title}
                    </p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
                      Last updated: {req.updatedAt}
                    </p>
                  </div>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      background: `${statusColor[req.status]}15`,
                      color: statusColor[req.status],
                    }}
                  >
                    {statusLabel[req.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
