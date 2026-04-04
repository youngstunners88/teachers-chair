// lib/state/slices/notesSlice.ts
// Notes state slice

import { StateCreator } from 'zustand';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: 'daily' | 'lesson_ideas' | 'student_notes' | 'quick_capture';
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

export interface NotesSlice {
  // State
  notes: Note[];
  activeNote: string | null;
  isEditing: boolean;
  
  // Actions
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  setActiveNote: (id: string | null) => void;
  setEditing: (editing: boolean) => void;
}

export const createNotesSlice: StateCreator<NotesSlice> = (set) => ({
  // Initial state
  notes: [],
  activeNote: null,
  isEditing: false,
  
  // Actions
  addNote: (note) => {
    const id = `note-${Date.now()}`;
    const newNote: Note = {
      ...note,
      id,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    set((state) => ({
      notes: [newNote, ...state.notes],
      activeNote: id,
    }));
    
    return id;
  },
  
  updateNote: (id, updates) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id
          ? { ...note, ...updates, updatedAt: Date.now() }
          : note
      ),
    }));
  },
  
  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
      activeNote: state.activeNote === id ? null : state.activeNote,
    }));
  },
  
  setActiveNote: (id) => set({ activeNote: id }),
  
  setEditing: (editing) => set({ isEditing: editing }),
});
