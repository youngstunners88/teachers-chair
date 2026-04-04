'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Note, NoteCategory, notesStore } from '@/lib/notes/store';
import NoteCard from '@/components/notes/NoteCard';
import { Icons } from '@/components/Icons';

const categoryMeta: Record<NoteCategory, { name: string; color: string; desc: string }> = {
  'daily-notes': { name: 'Daily Notes', color: '#8b5cf6', desc: 'Your daily journal and reflections' },
  'lesson-ideas': { name: 'Lesson Ideas', color: '#06b6d4', desc: 'Teaching concepts, activities, and resources' },
  'student-notes': { name: 'Student Notes', color: '#10b981', desc: 'Observations, progress, and parent comms' },
  'quick-capture': { name: 'Quick Capture', color: '#fbbf24', desc: 'Quick thoughts to organise later' },
};

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const category = params.category as NoteCategory;
  const meta = categoryMeta[category] || { name: category, color: '#8b5cf6', desc: '' };

  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadNotes = async () => {
    setIsLoading(true);
    const data = await notesStore.getNotes(category);
    setNotes(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadNotes();
  }, [category]);

  const handleAddNote = async () => {
    const note = await notesStore.saveNote(category, 'New Note', '');
    router.push(`/notes/${category}/${note.id}`);
  };

  return (
    <div style={{ maxWidth: 1000 }}>
      {/* Breadcrumb + Header */}
      <div style={{ marginBottom: 28 }}>
        <Link
          href="/notes"
          style={{
            fontSize: 13,
            color: 'rgba(255,255,255,0.5)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 12,
          }}
        >
          <Icons.ArrowLeft />
          Back to My Notes
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: 'white', margin: 0 }}>{meta.name}</h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)', margin: '6px 0 0 0' }}>{meta.desc}</p>
          </div>
          <button onClick={handleAddNote} className="btn-gradient" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icons.Plus />
            Add Note
          </button>
        </div>
      </div>

      {/* Notes List */}
      {isLoading ? (
        <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading notes...</p>
      ) : notes.length === 0 ? (
        <div
          className="glass-card"
          style={{
            padding: 48,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: `${meta.color}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: meta.color,
              margin: '0 auto 20px',
            }}
          >
            <Icons.Note />
          </div>
          <h4 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 8 }}>No notes in {meta.name} yet</h4>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 24 }}>
            Start writing your first note. Everything is saved automatically.
          </p>
          <button onClick={handleAddNote} className="btn-gradient">
            Create Your First Note
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
