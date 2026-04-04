'use client';

import { openDB, DBSchema, IDBPDatabase } from 'idb';

// ==================== TYPES ====================

export type NoteCategory = 'daily-notes' | 'lesson-ideas' | 'student-notes' | 'quick-capture';

export interface Note {
  id: string;
  category: NoteCategory;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

interface NotesDB extends DBSchema {
  notes: {
    key: string;
    value: Note;
    indexes: {
      'by-category': string;
      'by-updated': number;
    };
  };
}

// ==================== DATABASE ====================

const DB_NAME = 'teacher-notes';
const DB_VERSION = 1;

class NotesStore {
  private db: IDBPDatabase<NotesDB> | null = null;

  async initialize(): Promise<void> {
    if (this.db) return;
    this.db = await openDB<NotesDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('notes')) {
          const store = db.createObjectStore('notes', { keyPath: 'id' });
          store.createIndex('by-category', 'category');
          store.createIndex('by-updated', 'updatedAt');
        }
      },
    });
  }

  private ensureDb() {
    if (!this.db) throw new Error('Notes database not initialized');
  }

  async saveNote(category: NoteCategory, title: string, content: string, id?: string): Promise<Note> {
    await this.initialize();
    this.ensureDb();

    const now = Date.now();
    const note: Note = {
      id: id || crypto.randomUUID(),
      category,
      title: title.trim() || 'Untitled Note',
      content,
      createdAt: now,
      updatedAt: now,
    };

    if (id) {
      const existing = await this.db!.get('notes', id);
      if (existing) {
        note.createdAt = existing.createdAt;
      }
    }

    await this.db!.put('notes', note);
    return note;
  }

  async getNotes(category?: NoteCategory): Promise<Note[]> {
    await this.initialize();
    this.ensureDb();

    let notes: Note[];
    if (category) {
      notes = await this.db!.getAllFromIndex('notes', 'by-category', category);
    } else {
      notes = await this.db!.getAll('notes');
    }

    return notes.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getNote(id: string): Promise<Note | undefined> {
    await this.initialize();
    this.ensureDb();
    return this.db!.get('notes', id);
  }

  async deleteNote(id: string): Promise<void> {
    await this.initialize();
    this.ensureDb();
    await this.db!.delete('notes', id);
  }

  async searchNotes(query: string): Promise<Note[]> {
    await this.initialize();
    this.ensureDb();

    const notes = await this.db!.getAll('notes');
    const lower = query.toLowerCase();
    return notes
      .filter(
        (n) =>
          n.title.toLowerCase().includes(lower) ||
          n.content.toLowerCase().includes(lower)
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

// Singleton instance
export const notesStore = new NotesStore();
