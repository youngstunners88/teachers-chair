import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { OfflineDB, offlineDB } from './offline-db';

// Mock idb
vi.mock('idb', () => ({
  openDB: vi.fn(),
}));

describe('OfflineDB', () => {
  let mockDB: any;
  let db: OfflineDB;

  beforeEach(() => {
    // Create mock database
    mockDB = {
      get: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      getAll: vi.fn(),
      getAllFromIndex: vi.fn(),
      count: vi.fn(),
      countFromIndex: vi.fn(),
      transaction: vi.fn(() => ({
        objectStore: vi.fn(() => ({
          getAll: vi.fn(),
          index: vi.fn(() => ({
            getAll: vi.fn(),
          })),
        })),
        done: Promise.resolve(),
      })),
    };

    // Mock openDB to return our mock
    const { openDB } = await import('idb');
    (openDB as any).mockResolvedValue(mockDB);

    db = new OfflineDB();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with a unique node ID', async () => {
      // Mock localStorage
      const localStorageMock = {
        getItem: vi.fn().mockReturnValue(null),
        setItem: vi.fn(),
      };
      Object.defineProperty(window, 'localStorage', {
        value: localStorageMock,
        writable: true,
      });

      // Mock crypto.randomUUID
      const mockUUID = 'test-uuid-123';
      Object.defineProperty(global, 'crypto', {
        value: {
          randomUUID: vi.fn().mockReturnValue(mockUUID),
        },
        writable: true,
      });

      await db.initialize();

      expect(localStorageMock.setItem).toHaveBeenCalledWith('tcc-node-id', mockUUID);
    });

    it('should reuse existing node ID from localStorage', async () => {
      const existingUUID = 'existing-uuid-456';
      const localStorageMock = {
        getItem: vi.fn().mockReturnValue(existingUUID),
        setItem: vi.fn(),
      };
      Object.defineProperty(window, 'localStorage', {
        value: localStorageMock,
        writable: true,
      });

      db = new OfflineDB();
      await db.initialize();

      expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });
  });

  describe('content operations', () => {
    beforeEach(async () => {
      await db.initialize();
    });

    it('should save new content', async () => {
      const content = {
        id: 'content-1',
        title: 'Math Lesson',
        type: 'lesson',
        source: 'upload',
      };

      mockDB.get.mockResolvedValue(undefined);

      await db.saveContent(content);

      expect(mockDB.put).toHaveBeenCalledWith(
        'content-items',
        expect.objectContaining({
          ...content,
          version: 1,
          syncStatus: 'pending',
          vectorClock: expect.any(Object),
          updatedAt: expect.any(Number),
        })
      );
    });

    it('should update existing content with version increment', async () => {
      const existingContent = {
        id: 'content-1',
        title: 'Old Title',
        version: 2,
        vectorClock: { 'node-1': 1 },
        updatedAt: Date.now() - 1000,
      };

      mockDB.get.mockResolvedValue(existingContent);

      const newContent = {
        id: 'content-1',
        title: 'New Title',
        type: 'lesson',
        source: 'upload',
      };

      await db.saveContent(newContent);

      expect(mockDB.put).toHaveBeenCalledWith(
        'content-items',
        expect.objectContaining({
          version: 3,
          vectorClock: expect.objectContaining({ 'node-1': 2 }),
        })
      );
    });

    it('should queue action when saving content', async () => {
      const content = {
        id: 'content-1',
        title: 'Test',
        type: 'lesson',
        source: 'upload',
      };

      mockDB.get.mockResolvedValue(undefined);

      await db.saveContent(content);

      // Check that action was queued
      expect(mockDB.put).toHaveBeenCalledWith(
        'action-queue',
        expect.objectContaining({
          entity: 'content',
          entityId: 'content-1',
          type: 'create',
          status: 'pending',
        })
      );
    });

    it('should retrieve content by ID', async () => {
      const mockContent = { id: 'content-1', title: 'Test' };
      mockDB.get.mockResolvedValue(mockContent);

      const result = await db.getContent('content-1');

      expect(mockDB.get).toHaveBeenCalledWith('content-items', 'content-1');
      expect(result).toEqual(mockContent);
    });

    it('should return undefined for non-existent content', async () => {
      mockDB.get.mockResolvedValue(undefined);

      const result = await db.getContent('non-existent');

      expect(result).toBeUndefined();
    });

    it('should delete content and queue action', async () => {
      mockDB.get.mockResolvedValue({ id: 'content-1', vectorClock: {} });

      await db.deleteContent('content-1');

      expect(mockDB.delete).toHaveBeenCalledWith('content-items', 'content-1');
      expect(mockDB.put).toHaveBeenCalledWith(
        'action-queue',
        expect.objectContaining({
          entity: 'content',
          entityId: 'content-1',
          type: 'delete',
        })
      );
    });
  });

  describe('WhatsApp operations', () => {
    beforeEach(async () => {
      await db.initialize();
    });

    it('should save WhatsApp message', async () => {
      const message = {
        id: 'msg-1',
        teacherId: 'teacher-1',
        recipientPhone: '+1234567890',
        templateName: 'lesson_reminder',
      };

      await db.saveMessage(message);

      expect(mockDB.put).toHaveBeenCalledWith(
        'whatsapp-messages',
        expect.objectContaining({
          ...message,
          retryCount: 0,
        })
      );
    });

    it('should get pending messages', async () => {
      const pendingMessages = [
        { id: 'msg-1', status: 'pending' },
        { id: 'msg-2', status: 'pending' },
      ];

      mockDB.getAllFromIndex.mockResolvedValue(pendingMessages);

      const result = await db.getPendingMessages();

      expect(mockDB.getAllFromIndex).toHaveBeenCalledWith(
        'whatsapp-messages',
        'by-status',
        'pending'
      );
      expect(result).toEqual(pendingMessages);
    });

    it('should update message status with timestamps', async () => {
      const message = {
        id: 'msg-1',
        status: 'pending',
      };

      mockDB.get.mockResolvedValue(message);

      await db.updateMessageStatus('msg-1', 'sent');

      expect(mockDB.put).toHaveBeenCalledWith(
        'whatsapp-messages',
        expect.objectContaining({
          id: 'msg-1',
          status: 'sent',
          sentAt: expect.any(Number),
        })
      );
    });
  });

  describe('action queue', () => {
    beforeEach(async () => {
      await db.initialize();
    });

    it('should queue an action', async () => {
      const action = {
        id: 'action-1',
        type: 'create',
        entity: 'content',
        entityId: 'content-1',
        payload: {},
        timestamp: Date.now(),
        vectorClock: {},
        retries: 0,
        status: 'pending',
      };

      await db.queueAction(action);

      expect(mockDB.put).toHaveBeenCalledWith('action-queue', action);
    });

    it('should get pending actions', async () => {
      const actions = [
        { id: 'action-1', status: 'pending' },
        { id: 'action-2', status: 'pending' },
      ];

      mockDB.getAllFromIndex.mockResolvedValue(actions);

      const result = await db.getPendingActions();

      expect(result).toEqual(actions);
    });

    it('should move action to failed', async () => {
      const action = {
        id: 'action-1',
        type: 'create',
        entity: 'content',
        status: 'pending',
      };

      await db.moveToFailed(action, 'Network error');

      expect(mockDB.put).toHaveBeenCalledWith(
        'failed-actions',
        expect.objectContaining({
          ...action,
          failedAt: expect.any(Number),
          errorDetails: 'Network error',
          status: 'failed',
        })
      );

      expect(mockDB.delete).toHaveBeenCalledWith('action-queue', 'action-1');
    });
  });

  describe('CRDT operations', () => {
    beforeEach(async () => {
      await db.initialize();
    });

    it('should increment vector clock correctly', () => {
      // This is a private method, so we test it indirectly through saveContent
      const content = {
        id: 'content-1',
        title: 'Test',
        type: 'lesson',
        source: 'upload',
      };

      mockDB.get.mockResolvedValue(undefined);

      db.saveContent(content);

      // The vector clock should be incremented
      expect(mockDB.put).toHaveBeenCalledWith(
        'content-items',
        expect.objectContaining({
          vectorClock: expect.any(Object),
        })
      );
    });

    it('should handle concurrent updates', async () => {
      const localContent = {
        id: 'content-1',
        title: 'Local Title',
        updatedAt: 1000,
        vectorClock: { node1: 2 },
      };

      const serverContent = {
        id: 'content-1',
        title: 'Server Title',
        updatedAt: 2000,
        vectorClock: { node2: 1 },
      };

      mockDB.get.mockResolvedValue(localContent);

      await db.mergeContent(serverContent);

      // Server is ahead in time, should use server version
      expect(mockDB.put).toHaveBeenCalledWith(
        'content-items',
        expect.objectContaining({
          ...serverContent,
          syncStatus: 'synced',
        })
      );
    });
  });

  describe('stats', () => {
    beforeEach(async () => {
      await db.initialize();
    });

    it('should return database stats', async () => {
      mockDB.count.mockResolvedValue(10);
      mockDB.countFromIndex.mockResolvedValue(5);

      const stats = await db.getStats();

      expect(stats).toEqual({
        contentCount: 10,
        pendingMessages: 5,
        pendingActions: 5,
        failedActions: 10,
        storageUsage: expect.any(Number),
      });
    });
  });
});
