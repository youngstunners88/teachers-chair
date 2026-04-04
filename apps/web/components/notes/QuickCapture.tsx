'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { NoteCategory, notesStore } from '@/lib/notes/store';
import { captureVoiceNote, isVoiceCaptureSupported } from '@/lib/notes/voice-capture';
import { Icons } from '@/components/Icons';

interface QuickCaptureProps {
  onCapture?: () => void;
}

const categoryOptions: { value: NoteCategory; label: string; color: string }[] = [
  { value: 'daily-notes', label: 'Daily Note', color: '#8b5cf6' },
  { value: 'lesson-ideas', label: 'Lesson Idea', color: '#06b6d4' },
  { value: 'student-notes', label: 'Student Note', color: '#10b981' },
  { value: 'quick-capture', label: 'Quick Capture', color: '#fbbf24' },
];

export default function QuickCapture({ onCapture }: QuickCaptureProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const handleQuickNote = async (category: NoteCategory) => {
    const note = await notesStore.saveNote(category, 'New Note', '');
    setIsOpen(false);
    onCapture?.();
    router.push(`/notes/${category}/${note.id}`);
  };

  const handleVoiceNote = async () => {
    setVoiceError(null);
    setIsListening(true);

    try {
      const result = await captureVoiceNote();
      setIsListening(false);

      if (result.success && result.transcript && result.category && result.title) {
        const note = await notesStore.saveNote(result.category, result.title, result.transcript);
        setIsOpen(false);
        onCapture?.();
        router.push(`/notes/${result.category}/${note.id}`);
      } else {
        setVoiceError(result.error || 'Could not understand. Please try again.');
      }
    } catch (err) {
      setIsListening(false);
      setVoiceError('Something went wrong. Please try again.');
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: isOpen ? '#ef4444' : 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          border: 'none',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 6px 24px rgba(139, 92, 246, 0.4)',
          transition: 'all 0.2s ease',
          transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
        }}
        aria-label="Quick capture"
      >
        <Icons.Plus />
      </button>

      {/* Quick Capture Panel */}
      {isOpen && (
        <div
          className="glass-card"
          style={{
            position: 'absolute',
            bottom: 72,
            right: 0,
            width: 280,
            padding: 20,
            zIndex: 100,
          }}
        >
          <h4 style={{ fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 16 }}>
            Quick Capture
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {categoryOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleQuickNote(opt.value)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.borderColor = opt.color + '40';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: opt.color,
                    flexShrink: 0,
                  }}
                />
                {opt.label}
              </button>
            ))}
          </div>

          {isVoiceCaptureSupported() && (
            <button
              onClick={handleVoiceNote}
              disabled={isListening}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 12,
                background: isListening ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                border: isListening ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
                color: isListening ? '#ef4444' : '#10b981',
                fontSize: 14,
                fontWeight: 600,
                cursor: isListening ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <Icons.Mic />
              {isListening ? 'Listening...' : 'Voice Note'}
            </button>
          )}

          {voiceError && (
            <p style={{ fontSize: 12, color: '#ef4444', marginTop: 12, textAlign: 'center' }}>
              {voiceError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
