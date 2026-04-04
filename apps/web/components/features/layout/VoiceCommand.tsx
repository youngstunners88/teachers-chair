'use client';

/**
 * Voice Command Button
 * Floating button to activate voice commands
 */

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';
import {
  MicrophoneIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export function VoiceCommandButton() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const toggleListening = useCallback(() => {
    if (isListening) {
      setIsListening(false);
      setTranscript('');
    } else {
      setIsListening(true);
      // In production, this would start speech recognition
      setTimeout(() => {
        setTranscript('What\'s my schedule today?');
      }, 1000);
    }
  }, [isListening]);

  return (
    <>
      {/* Voice Button */}
      <button
        onClick={toggleListening}
        className={cn(
          "fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all",
          isListening
            ? "bg-red-500 hover:bg-red-600 animate-pulse"
            : "bg-primary-500 hover:bg-primary-600 hover:scale-105"
        )}
      >
        {isListening ? (
          <XMarkIcon className="w-6 h-6 text-white" />
        ) : (
          <MicrophoneIcon className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Voice Overlay */}
      {isListening && (
        <div className="fixed inset-0 z-30 bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            {/* Animated Rings */}
            <div className="relative w-32 h-32 mx-auto mb-8">
              <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping" />
              <div className="absolute inset-4 bg-primary-500/30 rounded-full animate-ping" style={{ animationDelay: '0.2s' }} />
              <div className="absolute inset-8 bg-primary-500/40 rounded-full animate-ping" style={{ animationDelay: '0.4s' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <MicrophoneIcon className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Transcript */}
            <p className="text-xl text-white mb-2">
              {transcript || 'Listening...'}
            </p>
            <p className="text-sm text-slate-400">
              Try saying: &quot;What&apos;s my lesson on Friday?&quot;
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default VoiceCommandButton;
