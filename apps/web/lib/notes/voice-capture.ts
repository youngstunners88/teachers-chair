'use client';

import { NoteCategory, notesStore } from './store';

// Web Speech API types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export interface VoiceCaptureResult {
  success: boolean;
  transcript?: string;
  category?: NoteCategory;
  title?: string;
  error?: string;
}

function detectCategoryFromText(text: string): NoteCategory {
  const lower = text.toLowerCase();

  if (
    lower.includes('student') ||
    lower.includes('learner') ||
    lower.includes('parent') ||
    lower.includes('classroom behaviour') ||
    lower.includes('progress report')
  ) {
    return 'student-notes';
  }

  if (
    lower.includes('lesson') ||
    lower.includes('activity') ||
    lower.includes('worksheet') ||
    lower.includes('grade') ||
    lower.includes('subject') ||
    lower.includes('teaching') ||
    lower.includes('photosynthesis') ||
    lower.includes('math') ||
    lower.includes('science')
  ) {
    return 'lesson-ideas';
  }

  if (
    lower.includes('quick') ||
    lower.includes('remind me') ||
    lower.includes('later') ||
    lower.includes('todo') ||
    lower.includes('to do')
  ) {
    return 'quick-capture';
  }

  return 'daily-notes';
}

function generateTitleFromText(text: string): string {
  const sentences = text.split(/[.!?]/).filter((s) => s.trim().length > 0);
  const first = sentences[0]?.trim() || text.trim();

  if (first.length <= 50) return first;
  return first.slice(0, 47) + '...';
}

export function isVoiceCaptureSupported(): boolean {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export async function captureVoiceNote(): Promise<VoiceCaptureResult> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve({ success: false, error: 'Voice capture is only available in the browser' });
      return;
    }

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      resolve({ success: false, error: 'Voice capture is not supported on this device' });
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'en-ZA';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      const category = detectCategoryFromText(transcript);
      const title = generateTitleFromText(transcript);
      resolve({ success: true, transcript, category, title });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      resolve({ success: false, error: event.error || 'Voice capture failed' });
    };

    recognition.onend = () => {
      // If onresult didn't fire, treat as no speech detected
    };

    recognition.start();
  });
}

export async function saveVoiceNote(transcript: string, category: NoteCategory, title: string) {
  return notesStore.saveNote(category, title, transcript);
}
