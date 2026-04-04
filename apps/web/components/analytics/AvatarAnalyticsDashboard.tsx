'use client';

/**
 * Avatar Analytics Dashboard
 * Visualize avatar usage statistics and interactions
 * 
 * Features:
 * - Usage charts
 * - Language distribution
 * - Topic analysis
 * - Recent interactions
 * - Export reports
 */

import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { useAvatarAnalyticsData } from '@/lib/analytics/avatar-analytics';
import {
  ChartBarIcon,
  UsersIcon,
  ClockIcon,
  HeartIcon,
  GlobeAltIcon,
  TagIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';

interface AvatarAnalyticsDashboardProps {
  /** Avatar ID to filter by */
  avatarId?: string;
  /** ClassName */
  className?: string;
}

export function AvatarAnalyticsDashboard({
  avatarId,
  className,
}: AvatarAnalyticsDashboardProps) {
  const {
    totalInteractions,
    averageDuration,
    satisfactionRate,
    dailyStats,
    topLanguages,
    topTopics,
    peakHour,
    recentInteractions,
    exportReport,
  } = useAvatarAnalyticsData();

  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('7d');

  // Filter stats by date range
  const filteredStats = useMemo(() => {
    if (dateRange === 'all') return dailyStats;
    
    const days = dateRange === '7d' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return dailyStats.filter(d => new Date(d.date) >= cutoff);
  }, [dailyStats, dateRange]);

  // Calculate totals for filtered period
  const periodStats = useMemo(() => {
    const total = filteredStats.reduce((acc, day) => ({
      interactions: acc.interactions + day.totalInteractions,
      students: acc.students + day.uniqueStudents,
      duration: acc.duration + (day.averageDuration * day.totalInteractions),
    }), { interactions: 0, students: 0, duration: 0 });

    return {
      ...total,
      avgDuration: total.interactions > 0 ? total.duration / total.interactions : 0,
    };
  }, [filteredStats]);

  // Handle export
  const handleExport = () => {
    const report = exportReport();
    const blob = new Blob([report], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `avatar-analytics-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Avatar Analytics
          </h2>
          <p className="text-slate-500">
            Track how students interact with your AI avatar
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Date Range Selector */}
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            {(['7d', '30d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  dateRange === range
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                )}
              >
                {range === 'all' ? 'All Time' : `Last ${range}`}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<ChartBarIcon className="w-5 h-5" />}
          label="Total Interactions"
          value={periodStats.interactions.toLocaleString()}
          trend={+12}
          color="blue"
        />
        <StatCard
          icon={<UsersIcon className="w-5 h-5" />}
          label="Unique Students"
          value={periodStats.students.toLocaleString()}
          trend={+8}
          color="green"
        />
        <StatCard
          icon={<ClockIcon className="w-5 h-5" />}
          label="Avg. Session"
          value={`${Math.round(periodStats.avgDuration)}s`}
          trend={-5}
          color="purple"
        />
        <StatCard
          icon={<HeartIcon className="w-5 h-5" />}
          label="Satisfaction Rate"
          value={`${Math.round(satisfactionRate)}%`}
          trend={+15}
          color="pink"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usage Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
            Daily Interactions
          </h3>
          <div className="h-64 flex items-end gap-2">
            {filteredStats.length > 0 ? (
              filteredStats.map((day, i) => {
                const maxInteractions = Math.max(...filteredStats.map(d => d.totalInteractions), 1);
                const height = (day.totalInteractions / maxInteractions) * 100;
                
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-1 group"
                  >
                    <div className="relative w-full">
                      <div
                        className="w-full bg-primary-500 rounded-t-lg transition-all group-hover:bg-primary-400"
                        style={{ height: `${Math.max(height, 4)}%` }}
                      />
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {day.totalInteractions} interactions
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(day.date).toLocaleDateString('en', { weekday: 'narrow' })}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Peak Hours */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
            Peak Usage Hours
          </h3>
          <div className="space-y-3">
            {peakHour && (
              <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                    🏆 Peak Hour
                  </span>
                  <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                    {peakHour.hour}:00
                  </span>
                </div>
                <p className="text-xs text-primary-600/70 dark:text-primary-400/70">
                  {peakHour.count} interactions
                </p>
              </div>
            )}
            
            <div className="space-y-2">
              {Array.from({ length: 5 }, (_, i) => i + 9).map((hour) => (
                <div key={hour} className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 w-10">{hour}:00</span>
                  <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-300 dark:bg-slate-600 rounded-full"
                      style={{ width: `${Math.random() * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Language & Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Languages */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <GlobeAltIcon className="w-5 h-5 text-slate-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Languages Used
            </h3>
          </div>
          
          <div className="space-y-3">
            {topLanguages.length > 0 ? (
              topLanguages.map(([lang, count]) => {
                const total = topLanguages.reduce((a, b) => a + b[1], 0);
                const percentage = total > 0 ? (count / total) * 100 : 0;
                const langNames: Record<string, string> = {
                  en: 'English',
                  zh: '中文',
                  vi: 'Tiếng Việt',
                  ru: 'Русский',
                  ko: '한국어',
                  th: 'ไทย',
                };

                return (
                  <div key={lang} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 dark:text-slate-300">
                        {langNames[lang] || lang}
                      </span>
                      <span className="text-slate-500">{count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-400 text-center py-8">No data yet</p>
            )}
          </div>
        </div>

        {/* Topics */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TagIcon className="w-5 h-5 text-slate-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Popular Topics
            </h3>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {topTopics.length > 0 ? (
              topTopics.map(([topic, count]) => (
                <div
                  key={topic}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-sm"
                >
                  <span className="capitalize text-slate-700 dark:text-slate-300">
                    {topic}
                  </span>
                  <span className="ml-1.5 text-xs text-slate-500">
                    {count}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-8 w-full">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Interactions */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          Recent Interactions
        </h3>
        
        <div className="space-y-3">
          {recentInteractions.slice(0, 5).map((interaction) => (
            <div
              key={interaction.id}
              className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-900 dark:text-white truncate">
                    Q: {interaction.studentMessage}
                  </p>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                    A: {interaction.avatarResponse}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-slate-400">
                      {new Date(interaction.timestamp).toLocaleString()}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-slate-200 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-400">
                      {interaction.language}
                    </span>
                    {interaction.topics.map(topic => (
                      <span
                        key={topic}
                        className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
                
                {interaction.satisfaction && (
                  <div className={cn(
                    'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                    interaction.satisfaction === 'positive'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                      : 'bg-red-100 dark:bg-red-900/30 text-red-600'
                  )}>
                    {interaction.satisfaction === 'positive' ? '👍' : '👎'}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {recentInteractions.length === 0 && (
            <p className="text-slate-400 text-center py-8">
              No interactions yet. Share your avatar with students!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: number;
  color: 'blue' | 'green' | 'purple' | 'pink';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
    pink: 'bg-pink-50 dark:bg-pink-900/20 text-pink-600',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-start justify-between">
        <div className={cn('p-2 rounded-lg', colorClasses[color])}>
          {icon}
        </div>
        {trend !== 0 && (
          <span className={cn(
            'text-xs font-medium px-2 py-1 rounded-full',
            trend > 0 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
          )}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default AvatarAnalyticsDashboard;
