'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '../../components/Icons';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Icons.Dashboard },
  { name: 'Go Live', href: '/live', icon: Icons.Video },
  { name: 'Content', href: '/content', icon: Icons.Folder },
  { name: 'Community', href: '/community', icon: Icons.Users },
  { name: 'Classes', href: '/classes', icon: Icons.BookOpen },
  { name: 'Schedule', href: '/schedule', icon: Icons.Calendar },
  { name: 'Analytics', href: '/analytics', icon: Icons.Chart },
  { name: 'DAO', href: '/dao', icon: Icons.Shield },
  { name: 'Offline', href: '/offline', icon: Icons.Wifi },
  { name: 'Settings', href: '/settings', icon: Icons.Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: 280,
        background: '#12121a',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none' }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)',
            }}>
              <Icons.BookOpen />
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: 'white', margin: 0, letterSpacing: '-0.5px' }}>
                Teacher<span style={{ color: '#8b5cf6' }}>Hub</span>
              </h1>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', margin: 0, marginTop: 2 }}>Command Center</p>
            </div>
          </Link>
        </div>

        {/* Go Live Button */}
        <div style={{ padding: '20px 24px' }}>
          <Link href="/live" className="btn-live" style={{ width: '100%', justifyContent: 'center' }}>
            Go Live Now
          </Link>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '8px 16px', overflowY: 'auto' }}>
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={isActive ? 'nav-link active' : 'nav-link'}
                style={{ marginBottom: 4 }}
              >
                <Icon />
                <span>{item.name}</span>
                {item.name === 'Go Live' && (
                  <span style={{ marginLeft: 'auto', width: 8, height: 8, background: '#ef4444', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 600,
              fontSize: 16,
            }}>
              SJ
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'white', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Sarah Johnson
              </p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', margin: 0 }}>Math Teacher</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 280, minHeight: '100vh' }}>
        {/* Header */}
        <header style={{
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: 'white', margin: 0 }}>Dashboard</h2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: '4px 0 0 0' }}>Welcome back, Sarah!</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button className="icon-btn">
              <Icons.Search />
            </button>
            <button className="icon-btn" style={{ position: 'relative' }}>
              <Icons.Bell />
              <span style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 10,
                height: 10,
                background: '#ef4444',
                borderRadius: '50%',
                border: '2px solid #12121a',
              }} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div style={{ padding: 32 }}>
          {children}
        </div>
      </main>
    </div>
  );
}
