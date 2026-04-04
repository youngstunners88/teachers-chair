'use client';

import { useState, useEffect, useCallback } from 'react';
import { Note, NoteCategory, notesStore } from '@/lib/notes/store';
import { Icons } from '@/components/Icons';

interface NoteEditorProps {
  note?: Note;
  category: NoteCategory;
  onSave?: (note: Note) => void;
}

export default function NoteEditor({ note, category, onSave }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const autoSave = useCallback(async () => {
    if (!title.trim() && !content.trim()) return;

    setSaveStatus('saving');
    const saved = await notesStore.saveNote(
      category,
      title,
      content,
      note?.id
    );
    setSaveStatus('saved');
    onSave?.(saved);

    // Clear "saved" indicator after a moment
    setTimeout(() => setSaveStatus('idle'), 1500);
  }, [title, content, category, note?.id, onSave]);

  useEffect(() => {
    const timer = setTimeout(() => {
      autoSave();
    }, 1200);

    return () => clearTimeout(timer);
  }, [title, content, autoSave]);

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="input"
          style={{
            fontSize: 22,
            fontWeight: 700,
            background: 'transparent',
            border: 'none',
            padding: 0,
            flex: 1,
            marginRight: 16,
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 80, justifyContent: 'flex-end' }}>
          {saveStatus === 'saving' && (
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icons.RefreshCw />
              Saving...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span style={{ fontSize: 13, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icons.Check />
              Saved
            </span>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start typing your note here...&#10;&#10;Tip: Use **bold** and *italics* for simple formatting."
          className="input"
          style={{
            width: '100%',
            minHeight: 400,
            background: 'transparent',
            border: 'none',
            resize: 'vertical',
            fontSize: 15,
            lineHeight: 1.7,
            padding: 0,
          }}
        />
      </div>

      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 16 }}>
        Your note is saved automatically to your device. It works even when you are offline.
      </p>
    </div>
  );
}
