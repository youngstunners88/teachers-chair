import { handleCalendarIntent, VoiceCommand } from './calendar-handler';
import { handleNavigationIntent } from './navigation-handler';

export interface VoiceCommandResult {
  success: boolean;
  action: string;
  responseText: string;
  route?: string;
  params?: Record<string, string>;
}

class VoiceSynthesizer {
  private synth: SpeechSynthesis;
  private utterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : ({} as SpeechSynthesis);
  }

  speak(text: string, onEnd?: () => void): void {
    if (typeof window === 'undefined' || !this.synth) return;
    
    this.stop();
    this.utterance = new SpeechSynthesisUtterance(text);
    this.utterance.rate = 1.05;
    this.utterance.pitch = 1;
    
    // Try to find a good English voice
    const voices = this.synth.getVoices();
    const preferred = voices.find((v) => v.name.includes('Google UK English Female'))
      || voices.find((v) => v.name.includes('Samantha'))
      || voices.find((v) => v.lang.startsWith('en') && v.name.includes('Female'))
      || voices.find((v) => v.lang.startsWith('en'))
      || voices[0];
    
    if (preferred) {
      this.utterance.voice = preferred;
    }

    if (onEnd) {
      this.utterance.onend = onEnd;
    }

    this.synth.speak(this.utterance);
  }

  stop(): void {
    if (typeof window === 'undefined' || !this.synth) return;
    this.synth.cancel();
  }

  isSpeaking(): boolean {
    if (typeof window === 'undefined' || !this.synth) return false;
    return this.synth.speaking;
  }
}

export const voiceSynthesizer = new VoiceSynthesizer();

function parseIntent(transcript: string): VoiceCommand {
  const lower = transcript.toLowerCase();
  
  // Calendar-related keywords
  const calendarKeywords = [
    'calendar', 'schedule', 'lesson', 'class', 'classes',
    'what do i have', 'what is my', 'when is', 'timetable',
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
    'today', 'tomorrow', 'next week', 'this week',
  ];
  
  const isCalendar = calendarKeywords.some((kw) => lower.includes(kw));
  
  if (isCalendar) {
    return {
      intent: 'calendar',
      raw: transcript,
      entities: {},
    };
  }

  // Navigation-related keywords
  const navKeywords = [
    'go to', 'open', 'bring up', 'show me', 'take me to',
    'dashboard', 'agents', 'hermes', 'spacebot', 'live', 'content',
    'community', 'whatsapp', 'notes', 'settings', 'analytics',
  ];
  
  const isNavigation = navKeywords.some((kw) => lower.includes(kw));
  
  if (isNavigation) {
    return {
      intent: 'navigation',
      raw: transcript,
      entities: {},
    };
  }

  return {
    intent: 'unknown',
    raw: transcript,
    entities: {},
  };
}

export async function executeVoiceCommand(transcript: string): Promise<VoiceCommandResult> {
  const intent = parseIntent(transcript);

  // Calendar intent
  if (intent.intent === 'calendar') {
    const result = await handleCalendarIntent(intent);
    const responseText = result.responseText;

    const params: Record<string, string> = {};
    if (result.date) params.date = result.date;
    if (result.time) params.time = result.time;
    if (result.events.length > 0 && result.time && result.date) {
      params.highlight = `${result.date}-${result.time.replace(':', '-')}`;
    }

    voiceSynthesizer.speak(responseText);

    return {
      success: true,
      action: result.action,
      responseText,
      route: '/schedule',
      params,
    };
  }

  // Navigation intent
  if (intent.intent === 'navigation') {
    const navResult = handleNavigationIntent(intent);
    if (navResult) {
      const pageName = navResult.route.replace('/', '').replace(/-/g, ' ') || 'dashboard';
      const responseText = `Opening ${pageName}.`;
      voiceSynthesizer.speak(responseText);

      return {
        success: true,
        action: 'navigate',
        responseText,
        route: navResult.route,
        params: navResult.params,
      };
    }
  }

  const fallbackText = "I'm not sure what you're asking. Try saying 'bring up my calendar' or 'what is my lesson on Friday at 1pm?'.";
  voiceSynthesizer.speak(fallbackText);

  return {
    success: false,
    action: 'unknown',
    responseText: fallbackText,
  };
}

export { parseIntent, VoiceSynthesizer };
