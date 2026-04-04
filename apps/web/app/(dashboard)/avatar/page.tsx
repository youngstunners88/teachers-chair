'use client';

/**
 * Avatar Management Page
 * Teachers can create and customize their AI avatar here
 * 
 * Features:
 * - Avatar creation/customization
 * - Preview avatar
 * - Configure voice and language
 * - Save to ICP
 */

import { useState, useEffect } from 'react';
import { AvatarCustomizer } from '@/components/avatar/AvatarCustomizer';
import { useAvatar, AvatarConfig } from '@/lib/avatar/store';
import { useStore } from '@/lib/state/store';
import { 
  SparklesIcon, 
  UserCircleIcon,
  VideoCameraIcon,
  GlobeAltIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function AvatarPage() {
  const { 
    avatar, 
    hasAvatar, 
    isLoading, 
    isSaving, 
    error, 
    createAvatar, 
    saveToICP,
    loadFromICP,
    clearError,
  } = useAvatar();
  
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load avatar on mount
  useEffect(() => {
    loadFromICP();
  }, []);

  // Handle save
  const handleSave = async (config: Omit<AvatarConfig, 'id' | 'createdAt' | 'updatedAt'>) => {
    createAvatar(config);
    await saveToICP();
    setIsCustomizing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
            <SparklesIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            AI Avatar
          </h1>
        </div>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          Create your personal AI teaching assistant. Your avatar will interact with students 
          in real-time with lip-synced responses across 6 languages.
        </p>
      </div>

      {/* Success Message */}
      {saveSuccess && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 animate-fade-in">
          <CheckCircleIcon className="w-5 h-5 text-green-500" />
          <span className="text-green-700 dark:text-green-300">
            Avatar saved successfully!
          </span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center justify-between">
          <span className="text-red-700 dark:text-red-300">{error}</span>
          <button 
            onClick={clearError}
            className="text-sm text-red-600 dark:text-red-400 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content */}
      {isCustomizing ? (
        <AvatarCustomizer
          currentAvatarUrl={avatar?.url}
          onSave={handleSave}
          onCancel={() => setIsCustomizing(false)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Avatar Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Current Avatar
                </h2>
              </div>
              
              <div className="p-6">
                {hasAvatar ? (
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Avatar Preview */}
                    <div className="w-full md:w-64 h-64 bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-xl flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-6xl mb-2">👨‍🏫</div>
                        <p className="text-sm text-slate-500">3D Preview</p>
                      </div>
                    </div>
                    
                    {/* Avatar Info */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <label className="text-sm text-slate-500">Name</label>
                        <p className="text-lg font-medium text-slate-900 dark:text-white">
                          {avatar?.name}
                        </p>
                      </div>
                      
                      <div>
                        <label className="text-sm text-slate-500">Style</label>
                        <p className="text-slate-900 dark:text-white capitalize">
                          {avatar?.style}
                        </p>
                      </div>
                      
                      <div>
                        <label className="text-sm text-slate-500">Voice</label>
                        <p className="text-slate-900 dark:text-white">
                          {avatar?.voicePreference}
                        </p>
                      </div>
                      
                      <div>
                        <label className="text-sm text-slate-500">Last Updated</label>
                        <p className="text-slate-900 dark:text-white">
                          {avatar?.updatedAt 
                            ? new Date(avatar.updatedAt).toLocaleDateString() 
                            : 'Never'}
                        </p>
                      </div>
                      
                      <div className="pt-4 flex gap-3">
                        <button
                          onClick={() => setIsCustomizing(true)}
                          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors"
                        >
                          Edit Avatar
                        </button>
                        <Link
                          href="/avatar-chat"
                          className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium transition-colors"
                        >
                          Test Chat
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <UserCircleIcon className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                      No Avatar Created Yet
                    </h3>
                    <p className="text-slate-500 mb-6 max-w-md mx-auto">
                      Create your AI teaching assistant to provide personalized, 
                      interactive learning experiences for your students.
                    </p>
                    <button
                      onClick={() => setIsCustomizing(true)}
                      className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium transition-all inline-flex items-center gap-2"
                    >
                      <SparklesIcon className="w-5 h-5" />
                      Create Avatar
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FeatureCard
                icon={<VideoCameraIcon className="w-6 h-6" />}
                title="Real-time Chat"
                description="Students can have live conversations with your avatar"
              />
              <FeatureCard
                icon={<GlobeAltIcon className="w-6 h-6" />}
                title="6 Languages"
                description="Automatic lip-sync in English, Chinese, Vietnamese, Russian, Korean, Thai"
              />
              <FeatureCard
                icon={<SparklesIcon className="w-6 h-6" />}
                title="Zero Cost"
                description="Runs entirely in the browser - no API costs per minute"
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tier Info */}
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-3">
                <SparklesIcon className="w-5 h-5" />
                <span className="font-semibold">Tier 3 Feature</span>
              </div>
              <p className="text-white/80 text-sm mb-4">
                AI Avatar is available on the Pro and Enterprise plans. 
                Upgrade to unlock this feature.
              </p>
              <button className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                Upgrade Plan
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
                Avatar Stats
              </h3>
              <div className="space-y-4">
                <StatRow label="Status" value={hasAvatar ? 'Active' : 'Not Created'} />
                <StatRow label="Interactions" value="0" />
                <StatRow label="Languages" value="6" />
                <StatRow label="Cost/Minute" value="$0.00" />
              </div>
            </div>

            {/* Help */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Need Help?
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-300 mb-4">
                Learn how to create the perfect avatar for your teaching style.
              </p>
              <a 
                href="#" 
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                View Documentation →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Feature Card Component
function FeatureCard({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-center text-primary-500 mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  );
}

// Stat Row Component
function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-900 dark:text-white">{value}</span>
    </div>
  );
}
