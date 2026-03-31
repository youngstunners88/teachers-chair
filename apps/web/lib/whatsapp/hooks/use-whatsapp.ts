// lib/whatsapp/hooks/use-whatsapp.ts
// React hook for WhatsApp messaging

'use client';

import { useState, useEffect, useCallback } from 'react';
import { KapsoWhatsAppClient, SendMessageOptions } from '../kapso-client';
import { offlineDB } from '@/lib/offline/offline-db';

interface UseWhatsAppOptions {
  apiKey: string;
  phoneNumberId: string;
  businessAccountId: string;
}

export function useWhatsApp(config: UseWhatsAppOptions) {
  const [client] = useState(() => new KapsoWhatsAppClient(config));
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<any[]>([]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update pending count
  useEffect(() => {
    const interval = setInterval(async () => {
      const pending = await offlineDB.getPendingMessages();
      setPendingCount(pending.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = useCallback(async () => {
    try {
      const templatesData = await client.getTemplates();
      setTemplates(templatesData);
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  }, [client]);

  // Send message
  const sendMessage = useCallback(async (options: SendMessageOptions) => {
    setIsLoading(true);
    setError(null);

    try {
      // Queue first for offline support
      const messageId = crypto.randomUUID();
      await offlineDB.saveMessage({
        id: messageId,
        teacherId: 'current-teacher',
        recipientPhone: options.to,
        templateName: options.template?.name || 'custom',
        parameters: options.template?.components?.[0]?.parameters || {},
        body: options.text,
        status: 'pending',
        createdAt: Date.now(),
      });

      // Try to send immediately if online
      if (navigator.onLine) {
        const response = await client.sendMessage(options);
        await offlineDB.updateMessageStatus(messageId, 'sent');
        setIsLoading(false);
        return response;
      }

      // Will be sent when back online
      setIsLoading(false);
      return { queued: true, messageId };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      setIsLoading(false);
      throw err;
    }
  }, [client]);

  // Broadcast message
  const broadcast = useCallback(async (params: {
    recipients: string[];
    templateName: string;
    parameters?: Record<string, string>;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await client.broadcast({
        ...params,
        language: 'en',
      });

      setIsLoading(false);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Broadcast failed');
      setIsLoading(false);
      throw err;
    }
  }, [client]);

  // Get templates
  const getTemplates = useCallback(async () => {
    return client.getTemplates();
  }, [client]);

  return {
    client,
    isOnline,
    pendingCount,
    isLoading,
    error,
    templates,
    sendMessage,
    broadcast,
    getTemplates,
    refreshTemplates: loadTemplates,
  };
}

export default useWhatsApp;
