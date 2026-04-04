'use client';

/**
 * Avatar Analytics Page
 * Full analytics dashboard for avatar interactions
 */

import { AvatarAnalyticsDashboard } from '@/components/analytics/AvatarAnalyticsDashboard';
import { ChartBarIcon } from '@heroicons/react/24/outline';

export default function AvatarAnalyticsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
            <ChartBarIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Avatar Analytics
          </h1>
        </div>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          Track and analyze how students interact with your AI avatar. 
          Understand usage patterns, popular topics, and student satisfaction.
        </p>
      </div>

      {/* Analytics Dashboard */}
      <AvatarAnalyticsDashboard />
    </div>
  );
}
