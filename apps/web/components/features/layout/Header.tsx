'use client';

/**
 * Dashboard Header
 * Top navigation bar with search, notifications, and user actions
 */

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useUI } from '@/lib/state/store';
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  BellIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

export function Header() {
  const { sidebarOpen, toggleSidebar } = useUI();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');

  // Get page title from pathname
  const getPageTitle = () => {
    const path = pathname.split('/')[1];
    if (!path) return 'Dashboard';
    return path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-auto z-30 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
      <div className="h-full flex items-center justify-between px-4 lg:px-6">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Bars3Icon className="w-5 h-5 text-slate-400" />
          </button>

          {/* Page Title */}
          <h1 className="text-xl font-semibold text-white hidden sm:block">
            {getPageTitle()}
          </h1>
        </div>

        {/* Center Section - Search */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lessons, students, notes..."
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Upgrade Button */}
          <Link
            href="/avatar"
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg text-purple-400 text-sm font-medium hover:from-purple-500/30 hover:to-pink-500/30 transition-all"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>AI Avatar</span>
          </Link>

          {/* Notifications */}
          <button className="relative p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <BellIcon className="w-5 h-5 text-slate-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* User Avatar */}
          <button className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-xl transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-blue-500" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
