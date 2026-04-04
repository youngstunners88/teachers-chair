import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { LessonEvent } from './types';

interface ScheduleDB extends DBSchema {
  lessons: {
    key: string;
    value: LessonEvent;
    indexes: {
      'by-date': string;
      'by-day-of-week': number;
    };
  };
}

const DB_NAME = 'teacher-schedule-db';
const DB_VERSION = 1;

async function getDB(): Promise<IDBPDatabase<ScheduleDB>> {
  return openDB<ScheduleDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('lessons')) {
        const store = db.createObjectStore('lessons', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
        store.createIndex('by-day-of-week', 'dayOfWeek');
      }
    },
  });
}

export async function getLessons(startDate: string, endDate: string): Promise<LessonEvent[]> {
  const db = await getDB();
  const lessons = await db.getAll('lessons');
  return lessons.filter(
    (lesson) => lesson.date >= startDate && lesson.date <= endDate
  );
}

export async function getLessonByDateTime(date: string, time: string): Promise<LessonEvent | null> {
  const db = await getDB();
  const lessons = await db.getAllFromIndex('lessons', 'by-date', date);
  
  // Find a lesson that overlaps with the given time
  const targetMinutes = timeToMinutes(time);
  const matching = lessons.find((lesson) => {
    const startMinutes = timeToMinutes(lesson.startTime);
    const endMinutes = timeToMinutes(lesson.endTime);
    return targetMinutes >= startMinutes && targetMinutes < endMinutes;
  });
  
  return matching || null;
}

export async function getLessonsByDayOfWeek(dayOfWeek: number): Promise<LessonEvent[]> {
  const db = await getDB();
  return db.getAllFromIndex('lessons', 'by-day-of-week', dayOfWeek);
}

export async function saveLesson(lesson: LessonEvent): Promise<void> {
  const db = await getDB();
  await db.put('lessons', lesson);
}

export async function deleteLesson(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('lessons', id);
}

export async function seedSampleData(): Promise<void> {
  const db = await getDB();
  const existing = await db.count('lessons');
  if (existing > 0) return;

  const today = new Date();
  const getDateForDay = (dayOffset: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + dayOffset);
    return d.toISOString().split('T')[0];
  };

  const sampleLessons: LessonEvent[] = [
    {
      id: 'lesson-1',
      title: 'Algebra Fundamentals',
      subject: 'Mathematics',
      grade: 'Grade 7',
      startTime: '09:00',
      endTime: '10:30',
      dayOfWeek: 1,
      date: getDateForDay(getDayOffset(1)),
      location: 'Classroom A',
      notes: 'Introduction to linear equations',
    },
    {
      id: 'lesson-2',
      title: 'Chemical Reactions',
      subject: 'Science',
      grade: 'Grade 8',
      startTime: '13:00',
      endTime: '14:00',
      dayOfWeek: 5,
      date: getDateForDay(getDayOffset(5)),
      location: 'Science Lab 2',
      notes: 'Acid-base reactions demo',
    },
    {
      id: 'lesson-3',
      title: 'Reading Comprehension',
      subject: 'English',
      grade: 'Grade 6',
      startTime: '10:00',
      endTime: '11:00',
      dayOfWeek: 3,
      date: getDateForDay(getDayOffset(3)),
      location: 'Classroom C',
      notes: 'Analyze "The Hunger Games" chapter 3',
    },
    {
      id: 'lesson-4',
      title: 'Geometry Basics',
      subject: 'Mathematics',
      grade: 'Grade 7',
      startTime: '13:00',
      endTime: '14:30',
      dayOfWeek: 5,
      date: getDateForDay(getDayOffset(5)),
      location: 'Classroom B',
      notes: 'Triangles and angles',
    },
    {
      id: 'lesson-5',
      title: 'World War II Overview',
      subject: 'History',
      grade: 'Grade 9',
      startTime: '14:00',
      endTime: '15:30',
      dayOfWeek: 2,
      date: getDateForDay(getDayOffset(2)),
      location: 'Hall B',
      notes: 'Causes and key battles',
    },
    {
      id: 'lesson-6',
      title: 'Forces and Motion',
      subject: 'Physics',
      grade: 'Grade 10',
      startTime: '09:00',
      endTime: '10:30',
      dayOfWeek: 4,
      date: getDateForDay(getDayOffset(4)),
      location: 'Physics Lab',
      notes: 'Newton\'s laws of motion',
    },
    {
      id: 'lesson-7',
      title: 'Essay Writing',
      subject: 'English',
      grade: 'Grade 8',
      startTime: '11:00',
      endTime: '12:30',
      dayOfWeek: 5,
      date: getDateForDay(getDayOffset(5)),
      location: 'Classroom D',
      notes: 'Persuasive essay structure',
    },
    {
      id: 'lesson-8',
      title: 'Cell Biology',
      subject: 'Biology',
      grade: 'Grade 9',
      startTime: '13:00',
      endTime: '14:00',
      dayOfWeek: 2,
      date: getDateForDay(getDayOffset(2)),
      location: 'Bio Lab',
      notes: 'Plant vs animal cells',
    },
  ];

  const tx = db.transaction('lessons', 'readwrite');
  for (const lesson of sampleLessons) {
    await tx.store.put(lesson);
  }
  await tx.done;
}

function getDayOffset(targetDay: number): number {
  const today = new Date().getDay();
  const diff = targetDay - today;
  return diff >= 0 ? diff : diff + 7;
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}
