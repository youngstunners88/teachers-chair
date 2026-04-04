// lib/types/notes.ts
// Notes types

export type NoteCategory = 'daily' | 'lesson_ideas' | 'student_notes' | 'quick_capture';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  synced?: boolean;
}

export interface NoteFilter {
  category?: NoteCategory;
  search?: string;
  tags?: string[];
  dateFrom?: number;
  dateTo?: number;
}
