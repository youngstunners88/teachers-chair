'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Note, notesStore } from '@/lib/notes/store';
import NoteCard from '@/components/notes/NoteCard';
import QuickCapture from '@/components/notes/QuickCapture';
import { Icons } from '@/components/Icons';

const categories = [
  {
    id: 'daily-notes',
    name: 'Daily Notes',
    desc: 'Your daily journal and reflections',
    color: '#8b5cf6',
    icon: Icons.Calendar,
  },
  {
    id: 'lesson-ideas',
    name: 'Lesson Ideas',
    desc: 'Teaching concepts, activities, and resources',
    color: '#06b6d4',
    icon: Icons.BookOpen,
  },
  {
    id: 'student-notes',
    name: 'Student Notes',
    desc: 'Observations, progress, and parent comms',
    color: '#10b981',
    icon: Icons.Users,
  },
  {
    id: 'quick-capture',
    name: 'Quick Capture',
    desc: 'Quick thoughts to organise later',
    color: '#fbbf24',
    icon: Icons.Zap,
  },
];

export default function NotesPage() {
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    const allNotes = await notesStore.getNotes();
    setRecentNotes(allNotes.slice(0, 6));

    const newCounts: Record<string, number> = {};
    for (const cat of categories) {
      newCounts[cat.id] = allNotes.filter((n) => n.category === cat.id).length;
    }
    setCounts(newCounts);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={{ maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'white', margin: 0 }}>My Notes</h2>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)', margin: '6px 0 0 0' }}>
            Capture ideas, plan lessons, and track student progress
          </p>
        </div>
        <QuickCapture onCapture={loadData} />
      </div>

      {/* Category Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.id}
              href={`/notes/${cat.id}`}
              className="glass-card"
              style={{
                padding: 28,
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  background: `${cat.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: cat.color,
                }}
              >
                <Icon />
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 4 }}>
                  {cat.name}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 10 }}>
                  {cat.desc}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: cat.color }}>
                  {isLoading ? '...' : `${counts[cat.id] || 0} note${counts[cat.id] === 1 ? '' : 's'}`}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Notes */}
      <div>
        <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 20 }}>Recent Notes</h3>

        {isLoading ? (
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading your notes...</p>
        ) : recentNotes.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: 40,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'rgba(139, 92, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8b5cf6',
                margin: '0 auto 20px',
              }}
            >
              <Icons.Note />
            </div>
            <h4 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 8 }}>No notes yet</h4>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 24 }}>
              Start capturing your ideas, lesson plans, and student observations.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              <Link href="/notes/daily-notes" className="btn-secondary">
                Write a Daily Note
              </Link>
              <Link href="/notes/lesson-ideas" className="btn-secondary">
                Add Lesson Idea
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {recentNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
