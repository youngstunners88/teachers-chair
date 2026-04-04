import { VoiceCommand } from './calendar-handler';

export interface NavigationHandlerResult {
  route: string;
  params?: Record<string, string>;
}

const NAVIGATION_MAP: { patterns: RegExp[]; route: string }[] = [
  {
    patterns: [/\bcalendar\b/i, /\bschedule\b/i, /\btimetable\b/i, /\bclasses\b/i],
    route: '/schedule',
  },
  {
    patterns: [/\bnotes\b/i, /\bmy notes\b/i, /\bnote\b/i],
    route: '/notes',
  },
  {
    patterns: [/\bagents\b/i, /\bhermes\b/i, /\bspacebot\b/i, /\bbots\b/i, /\bai\b/i],
    route: '/agents',
  },
  {
    patterns: [/\blive\b/i, /\bgo live\b/i, /\bstream\b/i, /\bstart class\b/i],
    route: '/live',
  },
  {
    patterns: [/\bcontent\b/i, /\bresources\b/i, /\bmaterials\b/i, /\bworksheets\b/i],
    route: '/content',
  },
  {
    patterns: [/\bcommunity\b/i, /\bwhatsapp\b/i, /\bparents\b/i, /\bgroups\b/i],
    route: '/community',
  },
  {
    patterns: [/\bdashboard\b/i, /\bhome\b/i, /\bmain page\b/i],
    route: '/dashboard',
  },
  {
    patterns: [/\bsettings\b/i, /\bpreferences\b/i, /\bprofile\b/i],
    route: '/settings',
  },
  {
    patterns: [/\banalytics\b/i, /\bstats\b/i, /\breports\b/i, /\bperformance\b/i],
    route: '/analytics',
  },
];

export function handleNavigationIntent(intent: VoiceCommand): NavigationHandlerResult | null {
  const transcript = intent.raw.toLowerCase();

  for (const mapping of NAVIGATION_MAP) {
    for (const pattern of mapping.patterns) {
      if (pattern.test(transcript)) {
        return { route: mapping.route };
      }
    }
  }

  return null;
}
