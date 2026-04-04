'use client';

import { useEffect, useState } from 'react';
import { SpaceBotBuilder } from '@/components/agents/SpaceBotBuilder';
import { sendMessage, getBuildQueue } from '@/lib/agents/spacebot-client';
import { recoverSession } from '@/lib/agents/memory-client';

type Message = {
  id: string;
  role: 'user' | 'agent';
  text: string;
  createdAt: number;
};

type BuildRequest = {
  id: string;
  title: string;
  status: 'pending' | 'in-progress' | 'done' | 'failed';
  updatedAt: string;
};

export default function SpaceBotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [buildQueue, setBuildQueue] = useState<BuildRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'requests'>('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [sessionRecovered, setSessionRecovered] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const teacherId = 'teacher-sarah-johnson';

    async function init() {
      try {
        const session = await getBuildQueue(teacherId);
        setSessionId(session.sessionId || `spacebot-${Date.now()}`);
        if (session.queue) {
          setBuildQueue(session.queue);
        }

        const recovered = await recoverSession('spacebot');
        if (recovered && recovered.messages && recovered.messages.length > 0) {
          setMessages(recovered.messages);
          setSessionRecovered(true);
        }
      } catch {
        setSessionId(`spacebot-${Date.now()}`);
      }

      setIsOffline(!navigator.onLine);
      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }

    init();
  }, []);

  const handleSend = async (text: string) => {
    setError('');
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await sendMessage(sessionId || `spacebot-${Date.now()}`, text);
      const agentMsg: Message = {
        id: `a-${Date.now()}`,
        role: 'agent',
        text: res.reply,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, agentMsg]);
    } catch {
      setError('Something went wrong. Your work is still saved.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, height: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 4 }}>
          SpaceBot
        </h1>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>
          Your builder. Create trackers, connect tools, and automate your classroom.
        </p>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <SpaceBotBuilder
          messages={messages}
          buildQueue={buildQueue}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onSend={handleSend}
          isLoading={isLoading}
          isOffline={isOffline}
          sessionRecovered={sessionRecovered}
        />
      </div>

      {error && (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 12,
            color: '#fca5a5',
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
