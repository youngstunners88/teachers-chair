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

const quickActions = [
  'Plan a lesson',
  'Find resources',
  'Create a quiz',
  'Make a video',
];

interface HermesChatProps {
  messages: Message[];
  onSend: (text: string) => void;
  isLoading: boolean;
  isOffline: boolean;
  sessionRecovered: boolean;
}

export function HermesChat({
  messages,
  onSend,
  isLoading,
  isOffline,
  sessionRecovered,
}: HermesChatProps) {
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
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput('');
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
                background: 'rgba(139, 92, 246, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8b5cf6',
                margin: '0 auto 16px',
              }}
            >
              <Icons.Book />
            </div>
            <p style={{ fontSize: 16, marginBottom: 4 }}>How can I help you today?</p>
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
                  background: 'rgba(139, 92, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#8b5cf6',
                  flexShrink: 0,
                }}
              >
                <Icons.Book />
              </div>
            )}
            <div
              style={{
                maxWidth: '70%',
                padding: '14px 18px',
                borderRadius: 16,
                background:
                  msg.role === 'user'
                    ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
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
                background: 'rgba(139, 92, 246, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8b5cf6',
                flexShrink: 0,
              }}
            >
              <Icons.Book />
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
                e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)';
                e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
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
    </div>
  );
}
