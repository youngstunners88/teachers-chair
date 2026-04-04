import { getLessonByDateTime, getLessons, getLessonsByDayOfWeek } from '@/lib/schedule/store';
import { LessonEvent } from '@/lib/schedule/types';

export interface VoiceCommand {
  intent: 'calendar' | 'navigation' | 'unknown';
  raw: string;
  entities: {
    day?: string;
    time?: string;
    date?: string;
    relative?: 'today' | 'tomorrow' | 'next week' | 'this week';
    action?: 'show' | 'list' | 'create' | 'what' | 'when';
  };
}

export interface CalendarHandlerResult {
  action: 'show' | 'list' | 'create';
  date?: string;
  time?: string;
  events: LessonEvent[];
  responseText: string;
}

const DAY_MAP: Record<string, number> = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thurs: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

export function parseTimeFromTranscript(transcript: string): string | undefined {
  const patterns = [
    /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
    /(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2})\s*o'?clock\s*(am|pm)?/i,
    /noon/i,
    /midnight/i,
  ];

  for (const pattern of patterns) {
    const match = transcript.match(pattern);
    if (!match) continue;

    if (match[0].toLowerCase() === 'noon') return '12:00';
    if (match[0].toLowerCase() === 'midnight') return '00:00';

    let hours = parseInt(match[1], 10);
    const minutes = match[2] && /^\d+$/.test(match[2]) ? parseInt(match[2], 10) : 0;
    const period = (match[3] || '').toLowerCase();

    if (period === 'pm' && hours !== 12) hours += 12;
    if (period === 'am' && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  return undefined;
}

export function parseDayFromTranscript(transcript: string): { dayName: string; dayIndex: number; date: string } | undefined {
  const lower = transcript.toLowerCase();

  // Check relative terms first
  const today = new Date();
  if (lower.includes('today')) {
    return { dayName: 'Today', dayIndex: today.getDay(), date: formatDate(today) };
  }
  if (lower.includes('tomorrow')) {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    return { dayName: 'Tomorrow', dayIndex: tomorrow.getDay(), date: formatDate(tomorrow) };
  }

  for (const [name, index] of Object.entries(DAY_MAP)) {
    const regex = new RegExp(`\\b${name}\\b`, 'i');
    if (regex.test(lower)) {
      const targetDate = getDateForDayOfWeek(index, lower.includes('next week'));
      return { dayName: name.charAt(0).toUpperCase() + name.slice(1), dayIndex: index, date: formatDate(targetDate) };
    }
  }

  return undefined;
}

export async function handleCalendarIntent(intent: VoiceCommand): Promise<CalendarHandlerResult> {
  const transcript = intent.raw.toLowerCase();
  const time = parseTimeFromTranscript(transcript);
  const dayInfo = parseDayFromTranscript(transcript);

  // Determine action
  let action: 'show' | 'list' | 'create' = 'show';
  if (transcript.includes('list') || transcript.includes('all') || transcript.includes('schedule') || transcript.includes('classes')) {
    action = 'list';
  } else if (transcript.includes('create') || transcript.includes('add') || transcript.includes('new') || transcript.includes('book')) {
    action = 'create';
  }

  // If we have both day and time, look up a specific lesson
  if (dayInfo && time) {
    const lesson = await getLessonByDateTime(dayInfo.date, time);
    if (lesson) {
      return {
        action,
        date: dayInfo.date,
        time,
        events: [lesson],
        responseText: `You have ${lesson.grade} ${lesson.subject}, ${lesson.title}, on ${dayInfo.dayName} at ${formatTime(time)} in ${lesson.location}.`,
      };
    }
    return {
      action,
      date: dayInfo.date,
      time,
      events: [],
      responseText: `You don't have any lessons on ${dayInfo.dayName} at ${formatTime(time)}.`,
    };
  }

  // If we only have a day, list all lessons for that day
  if (dayInfo) {
    const lessons = await getLessonsByDayOfWeek(dayInfo.dayIndex);
    const dayLessons = lessons.filter((l) => l.date === dayInfo.date);
    
    if (dayLessons.length === 0) {
      return {
        action,
        date: dayInfo.date,
        events: [],
        responseText: `You don't have any lessons on ${dayInfo.dayName}.`,
      };
    }

    const sorted = dayLessons.sort((a, b) => a.startTime.localeCompare(b.startTime));
    if (sorted.length === 1) {
      const lesson = sorted[0];
      return {
        action,
        date: dayInfo.date,
        events: sorted,
        responseText: `On ${dayInfo.dayName}, you have ${lesson.grade} ${lesson.subject}, ${lesson.title}, at ${formatTime(lesson.startTime)} in ${lesson.location}.`,
      };
    }

    const lessonList = sorted.map((l) => `${formatTime(l.startTime)}: ${l.grade} ${l.subject}`).join(', ');
    return {
      action,
      date: dayInfo.date,
      events: sorted,
      responseText: `On ${dayInfo.dayName}, you have ${sorted.length} lessons: ${lessonList}.`,
    };
  }

  // If we only have time, check today
  if (time) {
    const today = formatDate(new Date());
    const lesson = await getLessonByDateTime(today, time);
    if (lesson) {
      return {
        action,
        date: today,
        time,
        events: [lesson],
        responseText: `You have ${lesson.grade} ${lesson.subject}, ${lesson.title}, today at ${formatTime(time)} in ${lesson.location}.`,
      };
    }
    return {
      action,
      date: today,
      time,
      events: [],
      responseText: `You don't have any lessons today at ${formatTime(time)}.`,
    };
  }

  // Default: show this week's schedule
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const weekLessons = await getLessons(formatDate(startOfWeek), formatDate(endOfWeek));
  const sortedWeek = weekLessons.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

  if (sortedWeek.length === 0) {
    return {
      action: 'show',
      events: [],
      responseText: 'You have no lessons scheduled this week.',
    };
  }

  return {
    action: 'show',
    events: sortedWeek,
    responseText: `This week you have ${sortedWeek.length} lessons scheduled. Your next lesson is ${sortedWeek[0].grade} ${sortedWeek[0].subject} on ${sortedWeek[0].date} at ${formatTime(sortedWeek[0].startTime)}.`,
  };
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function formatTime(time: string): string {
  const [hoursStr, minutes] = time.split(':');
  const hours = parseInt(hoursStr, 10);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${period}`;
}

function getDateForDayOfWeek(dayOfWeek: number, nextWeek = false): Date {
  const today = new Date();
  const currentDay = today.getDay();
  let diff = dayOfWeek - currentDay;
  if (diff < 0 || (diff === 0 && nextWeek)) {
    diff += 7;
  }
  if (nextWeek) {
    diff += 7;
  }
  const target = new Date(today);
  target.setDate(today.getDate() + diff);
  return target;
}
