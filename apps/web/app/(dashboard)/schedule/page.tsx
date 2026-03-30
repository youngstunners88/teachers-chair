'use client';

export default function SchedulePage() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 7 PM

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
            Schedule
          </h1>
          <p className="text-[var(--foreground-muted)]">
            Plan your classes and live sessions
          </p>
        </div>
        <button className="btn-primary">
          + New Session
        </button>
      </div>

      <div className="card">
        {/* Calendar Header */}
        <div className="grid grid-cols-8 gap-2 mb-4">
          <div className="text-center text-sm text-[var(--foreground-muted)]">Time</div>
          {days.map((day) => (
            <div key={day} className="text-center font-medium text-[var(--foreground)]">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="space-y-2">
          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-8 gap-2">
              <div className="text-xs text-[var(--foreground-muted)] text-center">
                {hour}:00
              </div>
              {days.map((day, dayIndex) => {
                const hasClass = dayIndex < 5 && (hour === 9 || hour === 14);
                const isLive = dayIndex < 5 && hour === 9;
                
                return (
                  <div
                    key={`${day}-${hour}`}
                    className={`h-12 rounded-lg border ${
                      hasClass
                        ? isLive
                          ? 'bg-[#E85D5D]/10 border-[#E85D5D]'
                          : 'bg-[var(--primary-light)] border-[var(--primary)]'
                        : 'border-[var(--border)] hover:bg-[var(--background-secondary)]'
                    } cursor-pointer transition-colors`}
                  >
                    {hasClass && (
                      <div className="p-1">
                        <p className="text-xs font-medium text-[var(--foreground)] truncate">
                          {isLive ? '🔴 Live' : 'Class'}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="mt-6 card">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Upcoming Sessions</h3>
        <div className="space-y-3">
          {[
            { title: 'Mathematics - Fractions', time: 'Today, 2:00 PM', type: 'live', students: 28 },
            { title: 'Science - Chemical Reactions', time: 'Tomorrow, 9:00 AM', type: 'live', students: 24 },
            { title: 'English - Reading Comprehension', time: 'Wed, 10:00 AM', type: 'recorded', students: 32 },
          ].map((session, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-[var(--background-secondary)] rounded-lg">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${session.type === 'live' ? 'bg-[#E85D5D]' : 'bg-[var(--primary)]'}`} />
                <div>
                  <p className="font-medium text-[var(--foreground)]">{session.title}</p>
                  <p className="text-sm text-[var(--foreground-muted)]">{session.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-[var(--foreground-muted)]">👥 {session.students}</span>
                <button className="btn-secondary text-sm">
                  {session.type === 'live' ? 'Join' : 'Edit'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
