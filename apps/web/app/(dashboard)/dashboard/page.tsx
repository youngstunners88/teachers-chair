'use client';

import Link from 'next/link';

const stats = {
  upcomingClasses: 3,
  totalStudents: 127,
  contentItems: 24,
  liveMinutes: 342,
};

const quickActions = [
  { name: 'Start Live Class', icon: '🔴', href: '/live', color: 'from-[#D9A441] to-[#E85D5D]' },
  { name: 'Import from Twinkl', icon: '📚', href: '/content', color: 'from-[#7A9E7A] to-[#5B8A8A]' },
  { name: 'Pin to Pinterest', icon: '📌', href: '/content', color: 'from-[#D97A5B] to-[#D9A441]' },
  { name: 'Create Lesson', icon: '✏️', href: '/content', color: 'from-[#5B8A8A] to-[#7A9E7A]' },
];

export default function DashboardPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="mb-8 bg-gradient-to-r from-[var(--primary-light)] to-[rgba(91,138,138,0.1)] rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">
          Welcome back, Sarah! 👋
        </h2>
        <p className="text-[var(--foreground-muted)] mb-4">
          You have {stats.upcomingClasses} classes today. Ready to make an impact?
        </p>
        <Link href="/live" className="btn-golive inline-flex items-center gap-2">
          <span>🔴</span> Go Live Now
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="card card-interactive p-4 text-center"
            >
              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-2xl text-white`}>
                {action.icon}
              </div>
              <h4 className="font-medium text-[var(--foreground)] text-sm">{action.name}</h4>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.upcomingClasses}</p>
          <p className="text-sm text-[var(--foreground-muted)]">Upcoming Classes</p>
        </div>
        <div className="card">
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.totalStudents}</p>
          <p className="text-sm text-[var(--foreground-muted)]">Students</p>
        </div>
        <div className="card">
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.contentItems}</p>
          <p className="text-sm text-[var(--foreground-muted)]">Content Items</p>
        </div>
        <div className="card">
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.liveMinutes}</p>
          <p className="text-sm text-[var(--foreground-muted)]">Live Minutes</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: 'Completed live class', subject: 'Mathematics Grade 5', time: '2 hours ago', icon: '🎥' },
            { action: 'Imported resource', subject: 'Fractions Worksheet from Twinkl', time: '5 hours ago', icon: '📚' },
            { action: 'Pinned lesson', subject: 'Geometry Basics to Pinterest', time: 'Yesterday', icon: '📌' },
            { action: 'New student joined', subject: 'Science Grade 6', time: 'Yesterday', icon: '👤' },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-[var(--background-secondary)] rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="font-medium text-[var(--foreground)]">{item.action}</p>
                  <p className="text-sm text-[var(--foreground-muted)]">{item.subject}</p>
                </div>
              </div>
              <span className="text-sm text-[var(--foreground-muted)]">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
