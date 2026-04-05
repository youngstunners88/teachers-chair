import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendMessage, getSession } from './hermes-client';

describe('Hermes Client', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('sendMessage', () => {
    it('should send a message successfully', async () => {
      const mockResponse = {
        success: true,
        sessionId: 'session-123',
        reply: 'Here is your lesson plan...',
        metadata: {
          model: 'hermes-v1',
          tokensUsed: 150,
          processingTime: 1200,
        },
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await sendMessage('session-123', 'Create a math lesson');

      expect(global.fetch).toHaveBeenCalledWith('/api/agents/hermes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: 'session-123', message: 'Create a math lesson' }),
      });

      expect(result).toEqual(mockResponse);
    });

    it('should handle network errors', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(sendMessage('session-123', 'Hello')).rejects.toThrow('Network error');
    });

    it('should handle API errors with error message', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ error: 'Internal server error' }),
      });

      await expect(sendMessage('session-123', 'Hello')).rejects.toThrow('Internal server error');
    });

    it('should handle API errors without error message', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      await expect(sendMessage('session-123', 'Hello')).rejects.toThrow('Failed to send message');
    });

    it('should handle rate limiting', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({ error: 'Rate limit exceeded. Try again in 60 seconds.' }),
      });

      await expect(sendMessage('session-123', 'Hello')).rejects.toThrow('Rate limit exceeded');
    });

    it('should handle empty response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      const result = await sendMessage('session-123', 'Hello');
      expect(result).toEqual({});
    });
  });

  describe('getSession', () => {
    it('should retrieve a session successfully', async () => {
      const mockSession = {
        sessionId: 'session-123',
        agentId: 'hermes',
        messages: [],
        createdAt: Date.now(),
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockSession),
      });

      const result = await getSession('teacher-456');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/agents/hermes/session?teacherId=teacher-456',
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      expect(result).toEqual(mockSession);
    });

    it('should URL encode the teacher ID', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await getSession('teacher@example.com');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/agents/hermes/session?teacherId=teacher%40example.com',
        expect.any(Object)
      );
    });

    it('should handle session not found', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: 'Session not found' }),
      });

      await expect(getSession('teacher-456')).rejects.toThrow('Session not found');
    });

    it('should handle unauthorized access', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: 'Unauthorized' }),
      });

      await expect(getSession('teacher-456')).rejects.toThrow('Unauthorized');
    });
  });
});
