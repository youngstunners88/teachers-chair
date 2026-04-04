'use client';

/**
 * Avatar Chat Page
 * Interactive chat with AI teacher avatar
 * 
 * Features:
 * - Real-time conversation with 3D avatar
 * - Lip-synced responses
 * - Voice input
 * - Multi-language support
 */

import { useEffect, useState } from 'react';
import { HermesAvatarChat } from '@/components/avatar/HermesAvatarChat';
import { useAvatar } from '@/lib/avatar/store';
import { getSession } from '@/lib/agents/hermes-client';
import { SparklesIcon, ArrowLeftIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function AvatarChatPage() {
  const { avatar, hasAvatar, avatarUrl, avatarName, loadFromICP } = useAvatar();
  const [sessionId, setSessionId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Initialize session
  useEffect(() => {
    const init = async () => {
      await loadFromICP();
      
      // Create or get existing session
      try {
        const session = await getSession('teacher-avatar-demo');
        setSessionId(session.sessionId);
      } catch (error) {
        console.error('Failed to create session:', error);
        // Generate temporary session for demo
        setSessionId(`demo-${Date.now()}`);
      }
      
      setIsLoading(false);
    };

    init();
  }, []);

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500">Initializing avatar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/avatar"
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Chat with {avatarName}
                </h1>
                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                  Live
                </span>
              </div>
              <p className="text-sm text-slate-500">
                Your AI teaching assistant powered by Hermes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <SparklesIcon className="w-4 h-4 text-primary-500" />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Real-time Lip-sync
              </span>
            </div>
            <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              <InformationCircleIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden p-4 md:p-6">
        {hasAvatar ? (
          <HermesAvatarChat
            avatarConfig={{
              url: avatarUrl,
              name: avatarName,
              language: 'en',
            }}
            sessionId={sessionId}
          />
        ) : (
          <NoAvatarState />
        )}
      </div>
    </div>
  );
}

// No Avatar State
function NoAvatarState() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-md p-8">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 flex items-center justify-center">
          <SparklesIcon className="w-12 h-12 text-purple-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
          No Avatar Created Yet
        </h2>
        <p className="text-slate-500 mb-6">
          Create your AI teaching assistant first to start chatting. 
          Your avatar will provide personalized, interactive learning experiences.
        </p>
        <Link
          href="/avatar"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors"
        >
          <SparklesIcon className="w-5 h-5" />
          Create Avatar
        </Link>
      </div>
    </div>
  );
}
