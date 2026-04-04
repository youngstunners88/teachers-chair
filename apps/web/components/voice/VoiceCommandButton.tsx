'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { executeVoiceCommand, voiceSynthesizer } from '@/lib/voice/orchestrator';
import { VoiceResponseToast } from './VoiceResponseToast';

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

// Use any to avoid conflicting with existing SpeechRecognition declarations in lib/notes/voice-capture.ts
interface SpeechRec extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export function VoiceCommandButton() {
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [responseText, setResponseText] = useState('');
  const [responseRoute, setResponseRoute] = useState<string | undefined>();
  const [responseParams, setResponseParams] = useState<Record<string, string> | undefined>();
  const [showToast, setShowToast] = useState(false);
  const recognitionRef = useRef<SpeechRec | null>(null);
  const pendingTranscriptRef = useRef('');
  const router = useRouter();

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
  }, []);

  const handleResult = useCallback(async (finalTranscript: string) => {
    setTranscript(finalTranscript);
    setState('processing');

    try {
      const result = await executeVoiceCommand(finalTranscript);
      setResponseText(result.responseText);
      setResponseRoute(result.route);
      setResponseParams(result.params);
      setShowToast(true);

      if (result.success && result.route) {
        const url = result.params
          ? `${result.route}?${new URLSearchParams(result.params).toString()}`
          : result.route;
        router.push(url);
      }

      if (voiceSynthesizer.isSpeaking()) {
        setState('speaking');
        // transition back to idle after a reasonable time
        setTimeout(() => setState('idle'), 3000);
      } else {
        setState('idle');
      }
    } catch (err) {
      setResponseText("I didn't catch that. Please try again.");
      setShowToast(true);
      setState('error');
      voiceSynthesizer.speak("I didn't catch that. Please try again.", () => setState('idle'));
    }
  }, [router]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      console.warn('Web Speech API not supported in this browser.');
      return;
    }

    const recognition: SpeechRec = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setState('listening');
      setTranscript('');
      pendingTranscriptRef.current = '';
      setShowToast(false);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }
      const display = final || interim;
      setTranscript(display);
      pendingTranscriptRef.current = final || display;
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech' || event.error === 'aborted') {
        setState('idle');
      } else {
        setState('error');
        setResponseText("I didn't catch that. Please try again.");
        setShowToast(true);
      }
    };

    recognition.onend = () => {
      const lastTranscript = pendingTranscriptRef.current;
      if (lastTranscript.trim()) {
        handleResult(lastTranscript.trim());
      } else {
        setState('idle');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      stopListening();
    };
  }, [handleResult, stopListening]);

  const toggleListening = () => {
    if (state === 'listening') {
      stopListening();
      setState('idle');
      return;
    }

    if (!recognitionRef.current) {
      setState('error');
      setResponseText('Voice recognition is not supported in your browser.');
      setShowToast(true);
      return;
    }

    setState('listening');
    setTranscript('');
    pendingTranscriptRef.current = '';
    try {
      recognitionRef.current.start();
    } catch {
      // Already started or other error
    }
  };

  const getButtonColor = () => {
    switch (state) {
      case 'listening':
        return 'linear-gradient(135deg, #ef4444, #dc2626)';
      case 'processing':
        return 'linear-gradient(135deg, #fbbf24, #f59e0b)';
      case 'speaking':
        return 'linear-gradient(135deg, #8b5cf6, #ec4899)';
      case 'error':
        return 'linear-gradient(135deg, #6b7280, #4b5563)';
      default:
        return 'linear-gradient(135deg, #8b5cf6, #ec4899)';
    }
  };

  const getStatusText = () => {
    switch (state) {
      case 'listening':
        return 'Listening...';
      case 'processing':
        return 'Thinking...';
      case 'speaking':
        return 'Speaking...';
      case 'error':
        return 'Try again';
      default:
        return 'Tap to speak';
    }
  };

  return (
    <>
      <button
        onClick={toggleListening}
        aria-label="Voice command"
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9998,
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: getButtonColor(),
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: state === 'listening'
            ? '0 0 0 4px rgba(239, 68, 68, 0.3), 0 8px 32px rgba(239, 68, 68, 0.4)'
            : '0 4px 20px rgba(139, 92, 246, 0.35)',
          transition: 'all 0.3s ease',
          animation: state === 'listening' ? 'pulse-ring 1.5s infinite' : undefined,
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {state === 'listening' ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </>
          )}
        </svg>
      </button>

      {/* Status Pill */}
      <div
        style={{
          position: 'fixed',
          bottom: 28,
          right: 96,
          zIndex: 9998,
          padding: '10px 18px',
          background: 'rgba(18, 18, 26, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 12,
          color: 'white',
          fontSize: 14,
          fontWeight: 500,
          opacity: state === 'idle' ? 0 : 1,
          transform: state === 'idle' ? 'translateX(10px)' : 'translateX(0)',
          pointerEvents: 'none',
          transition: 'all 0.25s ease',
          maxWidth: 280,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: state === 'listening' ? '#ef4444' : state === 'processing' ? '#fbbf24' : '#8b5cf6',
              animation: state === 'listening' ? 'pulse 1.2s infinite' : undefined,
            }}
          />
          <span>{getStatusText()}</span>
        </div>
        {transcript && (
          <p
            style={{
              margin: '8px 0 0 0',
              fontSize: 13,
              color: 'rgba(255, 255, 255, 0.6)',
              fontStyle: 'italic',
              maxWidth: 240,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            &quot;{transcript}&quot;
          </p>
        )}
      </div>

      <VoiceResponseToast
        responseText={responseText}
        route={responseRoute}
        params={responseParams}
        visible={showToast}
        onClose={() => setShowToast(false)}
      />

      <style jsx>{`
        @keyframes pulse-ring {
          0% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
          }
          70% {
            box-shadow: 0 0 0 12px rgba(239, 68, 68, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.2); }
        }
      `}</style>
    </>
  );
}
