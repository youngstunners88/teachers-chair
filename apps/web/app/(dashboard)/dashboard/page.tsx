'use client';

import Link from 'next/link';
import { Icons } from '../../../components/Icons';

const stats = [
  { value: '12', label: 'Live Classes', change: '+3 this week', icon: Icons.Video, color: '#ef4444' },
  { value: '248', label: 'Students', change: '+18 new', icon: Icons.Users, color: '#8b5cf6' },
  { value: '45', label: 'Resources', change: '+8 this week', icon: Icons.Folder, color: '#06b6d4' },
  { value: '1.2k', label: 'Watch Hours', change: '+24%', icon: Icons.Clock, color: '#fbbf24' },
];

const quickActions = [
  { name: 'Start Live Class', icon: Icons.Video, href: '/live', color: '#ef4444', desc: 'Go live in seconds' },
  { name: 'Import Content', icon: Icons.Download, href: '/content', color: '#8b5cf6', desc: 'Twinkl, Pinterest' },
  { name: 'Share Lesson', icon: Icons.Share, href: '/content', color: '#06b6d4', desc: 'Social platforms' },
  { name: 'Create Quiz', icon: Icons.FileText, href: '/classes', color: '#fbbf24', desc: 'Interactive quiz' },
];

const recentActivity = [
  { action: 'Live class completed', subject: 'Advanced Mathematics', time: '2h ago', icon: Icons.Video, color: '#ef4444' },
  { action: 'New resource imported', subject: 'Physics Worksheet from Twinkl', time: '5h ago', icon: Icons.Download, color: '#8b5cf6' },
  { action: 'Content shared', subject: 'Geometry Basics to Pinterest', time: 'Yesterday', icon: Icons.Share, color: '#06b6d4' },
  { action: 'Student joined', subject: 'Science Class Grade 10', time: 'Yesterday', icon: Icons.UserPlus, color: '#10b981' },
];

export default function DashboardPage() {
  return (
    <div style={{ maxWidth: 1400 }}>
      {/* Welcome Banner */}
      <div style={{
        padding: '32px',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.15))',
        border: '1px solid rgba(139, 92, 246, 0.2)',
        borderRadius: 24,
        marginBottom: 32,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: -50,
          right: -50,
          width: 200,
          height: 200,
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent)',
          borderRadius: '50%',
          filter: 'blur(60px)',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: 'white', marginBottom: 8 }}>
            Ready to teach? <span style={{ color: '#8b5cf6' }}>Go Live!</span>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginBottom: 24 }}>
            You have 3 classes scheduled today. Your students are waiting.
          </p>
          <Link href="/live" className="btn-live">
            Start Live Class
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="stat-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: `${stat.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: stat.color,
                }}>
                  <Icon />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-change">{stat.change}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* Quick Actions */}
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 20 }}>Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <Link
                  key={i}
                  href={action.href}
                  className="glass-card"
                  style={{
                    padding: 24,
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                  }}
                >
                  <div style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    background: `${action.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: action.color,
                  }}>
                    <Icon />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: 'white', marginBottom: 4 }}>{action.name}</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{action.desc}</div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Upcoming Classes */}
          <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', margin: '32px 0 20px' }}>Upcoming Classes</h3>
          <div className="glass-card" style={{ padding: 24 }}>
            {[ 
              { subject: 'Mathematics', topic: 'Algebra Fundamentals', time: 'Today, 2:00 PM', students: 28, color: '#8b5cf6' },
              { subject: 'Physics', topic: 'Newton\'s Laws', time: 'Today, 4:30 PM', students: 24, color: '#06b6d4' },
              { subject: 'Chemistry', topic: 'Periodic Table', time: 'Tomorrow, 9:00 AM', students: 32, color: '#fbbf24' },
            ].map((cls, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: `${cls.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: cls.color,
                  }}>
                    <Icons.BookOpen />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 2 }}>{cls.topic}</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{cls.subject} • {cls.time}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
                  <Icons.Users />
                  {cls.students}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', marginBottom: 20 }}>Recent Activity</h3>
          <div className="glass-card" style={{ padding: 24 }}>
            {recentActivity.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  padding: '16px 0',
                  borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: `${item.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: item.color,
                    flexShrink: 0,
                  }}>
                    <Icon />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'white', marginBottom: 2 }}>{item.action}</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>{item.subject}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{item.time}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Now */}
          <h3 style={{ fontSize: 18, fontWeight: 600, color: 'white', margin: '32px 0 20px' }}>Live Now</h3>
          <div className="glass-card" style={{ padding: 20, borderColor: 'rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
              }}>
                <Icons.Video />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="live-dot" />
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'white' }}>LIVE</span>
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Advanced Mathematics</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
                <Icons.Users style={{ width: 16, height: 16, display: 'inline', marginRight: 6 }} />
                24 watching
              </div>
              <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: 13 }}>
                Join
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
