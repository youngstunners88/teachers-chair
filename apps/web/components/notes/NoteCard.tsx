'use client';

import Link from 'next/link';
import { Note } from '@/lib/notes/store';

interface NoteCardProps {
  note: Note;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    'daily-notes': 'Daily Notes',
    'lesson-ideas': 'Lesson Ideas',
    'student-notes': 'Student Notes',
    'quick-capture': 'Quick Capture',
  };
  return labels[category] || category;
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'daily-notes': '#8b5cf6',
    'lesson-ideas': '#06b6d4',
    'student-notes': '#10b981',
    'quick-capture': '#fbbf24',
  };
  return colors[category] || '#8b5cf6';
}

export default function NoteCard({ note }: NoteCardProps) {
  const preview = note.content.slice(0, 120).replace(/\n/g, ' ');
  const hasMore = note.content.length > 120;

  return (
    <Link
      href={`/notes/${note.category}/${note.id}`}
      className="glass-card"
      style={{
        padding: 24,
        textDecoration: 'none',
        display: 'block',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '4px 10px',
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 600,
            background: `${getCategoryColor(note.category)}15`,
            color: getCategoryColor(note.category),
          }}
        >
          {getCategoryLabel(note.category)}
        </span>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{formatDate(note.updatedAt)}</span>
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: 'white', marginBottom: 8, lineHeight: 1.4 }}>
        {note.title}
      </h3>
      <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, margin: 0 }}>
        {preview}
        {hasMore && '...'}
      </p>
    </Link>
  );
}
