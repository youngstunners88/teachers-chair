'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Note, NoteCategory, notesStore } from '@/lib/notes/store';
import NoteEditor from '@/components/notes/NoteEditor';
import { Icons } from '@/components/Icons';

const categoryNames: Record<NoteCategory, string> = {
  'daily-notes': 'Daily Notes',
  'lesson-ideas': 'Lesson Ideas',
  'student-notes': 'Student Notes',
  'quick-capture': 'Quick Capture',
};

export default function NoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const category = params.category as NoteCategory;
  const id = params.id as string;

  const [note, setNote] = useState<Note | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      const existing = await notesStore.getNote(id);
      setNote(existing);
      setIsLoading(false);
    };
    load();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    await notesStore.deleteNote(id);
    router.push(`/notes/${category}`);
  };

  if (isLoading) {
    return (
      <div style={{ maxWidth: 800 }}>
        <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading note...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800 }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <Link
          href={`/notes/${category}`}
          style={{
            fontSize: 13,
            color: 'rgba(255,255,255,0.5)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Icons.ArrowLeft />
          Back to {categoryNames[category] || category}
        </Link>

        <button
          onClick={handleDelete}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 16px',
            borderRadius: 10,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
          }}
        >
          <Icons.Trash />
          Delete
        </button>
      </div>

      {/* Editor */}
      <NoteEditor
        note={note}
        category={category}
        onSave={(saved) => setNote(saved)}
      />
    </div>
  );
}
