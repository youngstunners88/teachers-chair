import { NextRequest, NextResponse } from 'next/server';

export type NoteCategory = 'daily-notes' | 'lesson-ideas' | 'student-notes' | 'quick-capture';

export interface Note {
  id: string;
  category: NoteCategory;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

// In-memory mock store (resets on server restart)
const mockNotes: Map<string, Note> = new Map();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') as NoteCategory | null;

  let notes = Array.from(mockNotes.values());
  if (category) {
    notes = notes.filter((n) => n.category === category);
  }

  notes.sort((a, b) => b.updatedAt - a.updatedAt);

  return NextResponse.json({ notes });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, category, title, content } = body;

    if (!category || !title) {
      return NextResponse.json(
        { error: 'Category and title are required' },
        { status: 400 }
      );
    }

    const now = Date.now();
    const noteId = id || crypto.randomUUID();

    const note: Note = {
      id: noteId,
      category,
      title,
      content: content || '',
      createdAt: mockNotes.get(noteId)?.createdAt || now,
      updatedAt: now,
    };

    mockNotes.set(noteId, note);

    return NextResponse.json({ note });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
