export interface LessonEvent {
  id: string;
  title: string;
  subject: string;
  grade: string;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  date: string;      // YYYY-MM-DD
  location: string;
  notes: string;
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
