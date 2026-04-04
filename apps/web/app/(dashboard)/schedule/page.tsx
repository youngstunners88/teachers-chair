'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LessonEvent, SHORT_DAY_NAMES, DAY_NAMES } from '@/lib/schedule/types';
import { getLessons, seedSampleData } from '@/lib/schedule/store';
import { VoiceCommandButton } from '@/components/voice/VoiceCommandButton';

const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 7 PM

export default function SchedulePage() {
  const searchParams = useSearchParams();
  const highlightParam = searchParams.get('highlight');
  const dateParam = searchParams.get('date');
  const timeParam = searchParams.get('time');
  const [lessons, setLessons] = useState<LessonEvent[]>([]);
  const [weekOffset, setWeekOffset] = useState(0);
  const highlightRef = useRef<HTMLDivElement | null>(null);

  // Compute current week dates
  const weekDates = useMemo(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return d;
    });
  }, [weekOffset]);

  const weekStartStr = useMemo(() => weekDates[0].toISOString().split('T')[0], [weekDates]);
  const weekEndStr = useMemo(() => weekDates[6].toISOString().split('T')[0], [weekDates]);

  useEffect(() => {
    seedSampleData().then(() => {
      getLessons(weekStartStr, weekEndStr).then(setLessons);
    });
  }, [weekStartStr, weekEndStr]);

  // Scroll to highlighted slot
  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightParam, dateParam, timeParam, lessons]);

  const getLessonsForSlot = (dateStr: string, hour: number) => {
    return lessons.filter((lesson) => {
      if (lesson.date !== dateStr) return false;
      const startHour = parseInt(lesson.startTime.split(':')[0], 10);
      const endHour = parseInt(lesson.endTime.split(':')[0], 10);
      const endMinutes = parseInt(lesson.endTime.split(':')[1], 10);
      const effectiveEndHour = endMinutes > 0 ? endHour : endHour - 1;
      return hour >= startHour && hour <= effectiveEndHour;
    });
  };

  const isHighlighted = (dateStr: string, hour: number) => {
    if (highlightParam) {
      const [hYear, hMonth, hDay, ...hHourParts] = highlightParam.split('-');
      const hDate = `${hYear}-${hMonth}-${hDay}`;
      const hHour = parseInt(hHourParts[0], 10);
      return hDate === dateStr && hHour === hour;
    }
    if (dateParam && timeParam) {
      const tHour = parseInt(timeParam.split(':')[0], 10);
      return dateParam === dateStr && tHour === hour;
    }
    return false;
  };

  const formatHour = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const display = hour % 12 || 12;
    return `${display} ${period}`;
  };

  const monthLabel = weekDates[0].toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div style={{ padding: '32px', maxWidth: 1600 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'white', margin: 0 }}>Schedule</h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: '6px 0 0 0' }}>
            Plan your classes and live sessions • {monthLabel}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            style={{
              padding: '10px 18px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              color: 'white',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            ← Prev
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            style={{
              padding: '10px 18px',
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: 12,
              color: '#a78bfa',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            This Week
          </button>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            style={{
              padding: '10px 18px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              color: 'white',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Next →
          </button>
          <button
            style={{
              padding: '12px 22px',
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              border: 'none',
              borderRadius: 12,
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              marginLeft: 8,
            }}
          >
            + New Session
          </button>
        </div>
      </div>

      {/* Calendar Card */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 20,
          overflow: 'hidden',
        }}
      >
        {/* Calendar Header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '72px repeat(7, 1fr)',
            gap: 2,
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '16px 0',
          }}
        >
          <div style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
            Time
          </div>
          {weekDates.map((date, i) => {
            const isToday = new Date().toDateString() === date.toDateString();
            return (
              <div key={i} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: isToday ? '#a78bfa' : 'white',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                >
                  {SHORT_DAY_NAMES[i]}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: isToday ? '#a78bfa' : 'rgba(255,255,255,0.5)',
                    marginTop: 4,
                  }}
                >
                  {date.getDate()}
                </div>
                {isToday && (
                  <div
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: '#a78bfa',
                      margin: '4px auto 0',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Calendar Grid */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {hours.map((hour) => (
            <div
              key={hour}
              style={{
                display: 'grid',
                gridTemplateColumns: '72px repeat(7, 1fr)',
                gap: 2,
                minHeight: 80,
                borderTop: '1px solid rgba(255, 255, 255, 0.04)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  paddingTop: 12,
                  fontSize: 12,
                  color: 'rgba(255,255,255,0.4)',
                  fontWeight: 500,
                }}
              >
                {formatHour(hour)}
              </div>
              {weekDates.map((date, dayIndex) => {
                const dateStr = date.toISOString().split('T')[0];
                const slotLessons = getLessonsForSlot(dateStr, hour);
                const highlighted = isHighlighted(dateStr, hour);
                const isToday = new Date().toDateString() === date.toDateString();

                return (
                  <div
                    key={`${dateStr}-${hour}`}
                    ref={highlighted ? highlightRef : undefined}
                    style={{
                      padding: 6,
                      background: highlighted
                        ? 'rgba(139, 92, 246, 0.18)'
                        : isToday
                        ? 'rgba(139, 92, 246, 0.04)'
                        : 'transparent',
                      borderLeft: highlighted ? '2px solid #a78bfa' : 'none',
                      transition: 'background 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    {slotLessons.map((lesson) => {
                      const isLive = lesson.title.toLowerCase().includes('live') || lesson.notes.toLowerCase().includes('live');
                      return (
                        <div
                          key={lesson.id}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 8,
                            background: isLive
                              ? 'rgba(239, 68, 68, 0.12)'
                              : 'rgba(139, 92, 246, 0.12)',
                            border: `1px solid ${isLive ? 'rgba(239, 68, 68, 0.35)' : 'rgba(139, 92, 246, 0.25)'}`,
                            cursor: 'pointer',
                            transition: 'transform 0.15s ease',
                          }}
                          title={`${lesson.grade} ${lesson.subject}: ${lesson.notes}`}
                        >
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              color: isLive ? '#fca5a5' : '#c4b5fd',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            {isLive && <span style={{ fontSize: 10 }}>🔴</span>}
                            {lesson.grade}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 500,
                              color: 'white',
                              marginTop: 2,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {lesson.subject}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: 'rgba(255,255,255,0.5)',
                              marginTop: 2,
                            }}
                          >
                            {lesson.location}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div style={{ marginTop: 32 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 16 }}>Upcoming This Week</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 12,
          }}
        >
          {lessons
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
            .map((lesson) => {
              const isLive = lesson.title.toLowerCase().includes('live') || lesson.notes.toLowerCase().includes('live');
              const dayName = DAY_NAMES[new Date(lesson.date + 'T00:00:00').getDay()];
              return (
                <div
                  key={lesson.id}
                  style={{
                    padding: 16,
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: isLive ? '#ef4444' : '#8b5cf6',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'white' }}>
                        {lesson.grade} {lesson.subject}
                      </p>
                      <p style={{ margin: '4px 0 0 0', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
                        {dayName} • {formatTime(lesson.startTime)}–{formatTime(lesson.endTime)} • {lesson.location}
                      </p>
                    </div>
                  </div>
                  <button
                    style={{
                      padding: '8px 16px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 10,
                      color: 'white',
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {isLive ? 'Join' : 'Edit'}
                  </button>
                </div>
              );
            })}
        </div>
      </div>

      <VoiceCommandButton />
    </div>
  );
}

function formatTime(time: string) {
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 || 12;
  return `${display}:${m} ${ampm}`;
}
