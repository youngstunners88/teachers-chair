'use client';

import Link from 'next/link';
import { Icons } from '../../../components/Icons';

const stats = [
  { value: '3', label: 'Upcoming Classes', trend: '+1', color: 'var(--gold)' },
  { value: '127', label: 'Total Students', trend: '+12', color: 'var(--sage)' },
  { value: '24', label: 'Resources', trend: '+5', color: 'var(--terracotta)' },
  { value: '342', label: 'Live Minutes', trend: '+48', color: 'var(--gold-dark)' },
];

const quickActions = [
  { name: 'Start Live Class', icon: Icons.Live, href: '/live', color: 'var(--live)', bg: 'rgba(231, 76, 60, 0.1)' },
  { name: 'Import Resources', icon: Icons.Book, href: '/content', color: 'var(--sage)', bg: 'rgba(139, 168, 136, 0.15)' },
  { name: 'Share Content', icon: Icons.Share, href: '/content', color: 'var(--terracotta)', bg: 'rgba(199, 120, 94, 0.15)' },
  { name: 'New Lesson', icon: Icons.FileText, href: '/content', color: 'var(--gold)', bg: 'rgba(212, 168, 83, 0.15)' },
];

const recentActivity = [
  { action: 'Live class completed', subject: 'Mathematics Grade 5', time: '2 hours ago', icon: Icons.Video },
  { action: 'Resource imported', subject: 'Fractions Worksheet from Twinkl', time: '5 hours ago', icon: Icons.Download },
  { action: 'Content shared', subject: 'Geometry Basics to Pinterest', time: 'Yesterday', icon: Icons.Share },
  { action: 'New student joined', subject: 'Science Grade 6', time: 'Yesterday', icon: Icons.User },
];

export default function DashboardPage() {
  return (
    <div className="p-6 lg:p-8" style={{ maxWidth: 1400, margin: '0 auto' }}>
      {/* Welcome Section */}
      <div className="animate-fade-in" style={{
        padding: '32px',
        background: 'linear-gradient(135deg, rgba(212, 168, 83, 0.12) 0%, rgba(139, 168, 136, 0.08) 100%)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: 32,
        border: '1px solid rgba(212, 168, 83, 0.15)'
      }}>
        <h2 style={{ 
          fontSize: '1.875rem', 
          marginBottom: 8,
          color: 'var(--text-primary)'
        }}>
          Welcome back, Sarah
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          You have 3 classes today. Ready to make an impact?
        </p>
        <Link href="/live" className="btn-golive">
          Start Live Class
        </Link>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: 20,
        marginBottom: 32 
      }}>
        {stats.map((stat, i) => (
          <div 
            key={i} 
            className="glass-card"
            style={{ padding: 24 }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <p style={{ 
                  fontFamily: 'Playfair Display, serif',
                  fontSize: '2.5rem', 
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  lineHeight: 1
                }}>
                  {stat.value}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: 8 }}>
                  {stat.label}
                </p>
              </div>
              <span style={{
                padding: '4px 10px',
                background: 'rgba(107, 155, 107, 0.12)',
                color: 'var(--success)',
                borderRadius: 20,
                fontSize: '0.75rem',
                fontWeight: 600
              }}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ 
          fontSize: '1.25rem', 
          marginBottom: 20,
          color: 'var(--text-primary)'
        }}>
          Quick Actions
        </h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: 16 
        }}>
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
                  alignItems: 'flex-start'
                }}
              >
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: action.bg,
                  color: action.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16
                }}>
                  <Icon />
                </div>
                <span style={{
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}>
                  {action.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
            Recent Activity
          </h3>
          <button className="btn-ghost">
            View All
            <Icons.ArrowRight />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {recentActivity.map((item, i) => {
            const Icon = item.icon;
            return (
              <div 
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 16,
                  background: 'var(--cream-dark)',
                  borderRadius: 12
                }}
              >
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: 'var(--warm-white)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)'
                }}>
                  <Icon />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                    {item.action}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {item.subject}
                  </p>
                </div>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  {item.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
