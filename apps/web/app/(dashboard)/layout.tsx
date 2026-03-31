'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '../../components/Icons';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Icons.Dashboard },
  { name: 'Go Live', href: '/live', icon: Icons.Live },
  { name: 'Content Studio', href: '/content', icon: Icons.Content },
  { name: 'Community', href: '/community', icon: Icons.Community },
  { name: 'My Classes', href: '/classes', icon: Icons.Classes },
  { name: 'Schedule', href: '/schedule', icon: Icons.Schedule },
  { name: 'Analytics', href: '/analytics', icon: Icons.Analytics },
  { name: 'Settings', href: '/settings', icon: Icons.Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen" style={{ background: 'var(--cream)' }}>
      {/* Mobile Header */}
      <div className="lg:hidden">
        <div className="mobile-header">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-black/5 transition-colors"
            >
              <Icons.Menu />
            </button>
            <span className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--gold)' }}>
              Teacher Hub
            </span>
          </div>
          <Link href="/live" className="btn-golive text-sm py-2 px-4">
            Go Live
          </Link>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`sidebar ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        >
          {/* Logo */}
          <div className="p-6 border-b border-black/5">
            <Link href="/dashboard" className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, var(--gold) 0%, var(--gold-dark) 100%)' }}>
                <Icons.Book />
              </div>
              <div>
                <h1 className="text-xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
                  Teacher Hub
                </h1>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Command Center</p>
              </div>
            </Link>
          </div>

          {/* Go Live Button - Desktop */}
          <div className="hidden lg:block p-5">
            <Link href="/live" className="btn-golive w-full">
              Go Live Now
            </Link>
          </div>

          {/* Navigation */}
          <nav className="p-4 flex-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="p-5 border-t border-black/5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full flex items-center justify-center font-semibold"
                style={{ background: 'var(--gold-glow)', color: 'var(--gold-dark)' }}>
                SJ
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>Sarah Johnson</p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>Mathematics Teacher</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-[280px]">
          {children}
        </main>
      </div>
    </div>
  );
}
