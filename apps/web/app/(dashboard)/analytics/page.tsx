'use client';

export default function AnalyticsPage() {
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Analytics
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Track your teaching impact and growth
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Students', value: '156', change: '+12%', icon: '👥' },
          { label: 'Live Hours', value: '48', change: '+8%', icon: '🎥' },
          { label: 'Resources Shared', value: '89', change: '+24%', icon: '📚' },
          { label: 'Revenue', value: 'R18,500', change: '+15%', icon: '💰' },
        ].map((stat, i) => (
          <div key={i} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[var(--foreground-muted)] mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-[var(--foreground)]">{stat.value}</p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <p className="text-sm text-[#7A9E7A] mt-2">{stat.change} this month</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Student Growth */}
        <div className="card">
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Student Growth</h3>
          <div className="h-48 flex items-end justify-between gap-2">
            {[40, 55, 45, 70, 65, 85, 90, 100, 95, 120, 135, 156].map((value, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div 
                  className="w-full bg-[var(--primary)] rounded-t-lg transition-all"
                  style={{ height: `${(value / 160) * 100}%` }}
                />
                <span className="text-xs text-[var(--foreground-muted)]">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Engagement by Subject */}
        <div className="card">
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Engagement by Subject</h3>
          <div className="space-y-4">
            {[
              { subject: 'Mathematics', percentage: 85, color: '#D9A441' },
              { subject: 'Science', percentage: 72, color: '#7A9E7A' },
              { subject: 'English', percentage: 68, color: '#5B8A8A' },
              { subject: 'Art', percentage: 55, color: '#E85D5D' },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-[var(--foreground)]">{item.subject}</span>
                  <span className="text-[var(--foreground-muted)]">{item.percentage}%</span>
                </div>
                <div className="h-2 bg-[var(--background-secondary)] rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: 'Live class completed', subject: 'Mathematics Grade 5', students: 28, time: '2 hours ago' },
            { action: 'New student joined', subject: 'Science Grade 6', students: 1, time: '5 hours ago' },
            { action: 'Resource downloaded', subject: 'Fractions Worksheet', students: 15, time: '1 day ago' },
            { action: 'Live class completed', subject: 'English Grade 4', students: 32, time: '2 days ago' },
          ].map((activity, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-[var(--background-secondary)] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--primary-light)] flex items-center justify-center text-[var(--primary)]">
                  {activity.action.includes('Live') ? '🎥' : activity.action.includes('joined') ? '👤' : '📥'}
                </div>
                <div>
                  <p className="font-medium text-[var(--foreground)]">{activity.action}</p>
                  <p className="text-sm text-[var(--foreground-muted)]">{activity.subject}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-[var(--foreground-muted)]">{activity.time}</p>
                {activity.students > 1 && (
                  <p className="text-xs text-[var(--primary)]">+{activity.students} students</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
