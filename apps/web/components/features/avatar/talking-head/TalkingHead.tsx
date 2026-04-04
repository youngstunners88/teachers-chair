'use client';

/**
 * TalkingHead Avatar Component
 * Integrates met4citizen/TalkingHead for real-time 3D avatar lip-sync
 * 
 * Features:
 * - Real-time lip-sync with any TTS
 * - Multiple language support (EN, ZH, VI, RU, KO, TH)
 * - Emotion expressions (happy, serious, excited, etc.)
 * - Zero server costs - runs entirely in browser
 * 
 * @see https://github.com/met4citizen/TalkingHead
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { cn } from '@/lib/utils/cn';

interface TalkingHeadProps {
  /** Avatar GLB model URL */
  avatarUrl: string;
  /** Avatar configuration */
  config?: AvatarConfig;
  /** ClassName for container */
  className?: string;
  /** On load callback */
  onLoad?: () => void;
  /** On error callback */
  onError?: (error: Error) => void;
  /** Initial pose */
  initialPose?: string;
}

interface AvatarConfig {
  /** Lip-sync language modules to load */
  lipsyncModules?: string[];
  /** Audio gain for speech */
  mixerGainSpeech?: number;
  /** Background color */
  backgroundColor?: string;
  /** Camera position */
  cameraPosition?: [number, number, number];
  /** Light intensity */
  lightIntensity?: number;
}

interface SpeakOptions {
  /** Text to speak */
  text: string;
  /** Language code */
  language?: string;
  /** Emotion/mood */
  emotion?: 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised' | 'serious';
  /** Speech rate (0.5 - 2.0) */
  rate?: number;
  /** On speech start */
  onStart?: () => void;
  /** On speech end */
  onEnd?: () => void;
}

// Extend Window interface for TalkingHead
declare global {
  interface Window {
    TalkingHead?: any;
  }
}

export function TalkingHeadAvatar({
  avatarUrl,
  config = {},
  className,
  onLoad,
  onError,
  initialPose = 'standing',
}: TalkingHeadProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const talkingHeadRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const {
    lipsyncModules = ['en'],
    mixerGainSpeech = 3,
    backgroundColor = 'transparent',
    cameraPosition = [0, 1.6, 3],
    lightIntensity = 1,
  } = config;

  // Load TalkingHead library
  useEffect(() => {
    const loadTalkingHead = async () => {
      try {
        // Check if already loaded
        if (window.TalkingHead) {
          initializeTalkingHead();
          return;
        }

        // Load Three.js first
        const threeScript = document.createElement('script');
        threeScript.type = 'importmap';
        threeScript.textContent = JSON.stringify({
          imports: {
            three: 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js/+esm',
            'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/',
            talkinghead: 'https://cdn.jsdelivr.net/gh/met4citizen/TalkingHead@1.7/modules/talkinghead.mjs',
          },
        });
        document.head.appendChild(threeScript);

        // Wait for importmap to be processed
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Dynamically import TalkingHead
        const module = await import('https://cdn.jsdelivr.net/gh/met4citizen/TalkingHead@1.7/modules/talkinghead.mjs');
        window.TalkingHead = module.TalkingHead;

        initializeTalkingHead();
      } catch (err) {
        console.error('Failed to load TalkingHead:', err);
        onError?.(err instanceof Error ? err : new Error('Failed to load avatar'));
      }
    };

    const initializeTalkingHead = async () => {
      if (!containerRef.current || !window.TalkingHead) return;

      try {
        // Initialize TalkingHead
        talkingHeadRef.current = new window.TalkingHead(containerRef.current, {
          lipsyncModules,
          mixerGainSpeech,
          cameraPosition,
          lightIntensity,
        });

        // Load avatar model
        await talkingHeadRef.current.loadAvatar(avatarUrl, {
          autoScale: true,
        });

        // Set initial pose
        if (initialPose) {
          talkingHeadRef.current.setPose(initialPose);
        }

        setIsLoaded(true);
        onLoad?.();
      } catch (err) {
        console.error('Failed to initialize avatar:', err);
        onError?.(err instanceof Error ? err : new Error('Failed to initialize avatar'));
      }
    };

    loadTalkingHead();

    // Cleanup
    return () => {
      if (talkingHeadRef.current) {
        talkingHeadRef.current.dispose?.();
        talkingHeadRef.current = null;
      }
    };
  }, [avatarUrl, lipsyncModules.join(','), mixerGainSpeech, initialPose]);

  // Expose speak method via ref
  const speak = useCallback(async (options: SpeakOptions) => {
    if (!talkingHeadRef.current || !isLoaded) {
      console.warn('TalkingHead not ready');
      return;
    }

    const { text, language = 'en', emotion = 'neutral', rate = 1, onStart, onEnd } = options;

    try {
      setIsSpeaking(true);
      onStart?.();

      // Set emotion/mood
      talkingHeadRef.current.setMood(emotion);

      // Use Web Speech API for TTS
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = rate;
      
      utterance.onstart = () => {
        // Start lip-sync
        talkingHeadRef.current?.speakAudio(utterance);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech error:', err);
      setIsSpeaking(false);
      onEnd?.();
    }
  }, [isLoaded]);

  // Expose methods via a ref
  useEffect(() => {
    // Store speak method globally for this instance
    (containerRef.current as any)?.speak = speak;
  }, [speak]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full h-full min-h-[400px] rounded-lg overflow-hidden',
        'bg-gradient-to-b from-slate-900 to-slate-800',
        className
      )}
      style={{ backgroundColor }}
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-slate-400">Loading avatar...</span>
          </div>
        </div>
      )}
      
      {isSpeaking && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full">
          <div className="flex gap-0.5">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-3 bg-primary-400 rounded-full animate-pulse"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
          <span className="text-xs text-white/80">Speaking</span>
        </div>
      )}
    </div>
  );
}

// Hook to use TalkingHead
export function useTalkingHead(containerRef: React.RefObject<HTMLDivElement>) {
  const [isReady, setIsReady] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback(async (options: SpeakOptions) => {
    const container = containerRef.current;
    if (!container || !(container as any).speak) {
      console.warn('TalkingHead not ready');
      return;
    }

    setIsSpeaking(true);
    await (container as any).speak(options);
    setIsSpeaking(false);
  }, [containerRef]);

  return { isReady, isSpeaking, speak };
}

export default TalkingHeadAvatar;
