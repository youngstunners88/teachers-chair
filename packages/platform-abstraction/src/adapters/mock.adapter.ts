/**
 * Mock Platform Adapter
 * 
 * Mock implementation for testing and development.
 * Simulates platform behavior without external dependencies.
 */

import { BasePlatformAdapter } from './base-adapter.js';
import type {
  IPlatform,
  ILivePlatform,
  IContentPlatform,
  ISocialPlatform,
  LiveCapabilities,
  ContentCapabilities,
  SocialCapabilities,
  SessionDetails,
  LiveSession,
  Participant,
  ChatMessage,
  AttendanceRecord,
  AuthResult,
  PlatformConfig,
  ContentItem,
  ContentFilters,
  ImportResult,
  SocialPost,
  PostResult,
  SocialAnalytics,
} from '../types/index.js';

/**
 * Mock adapter options
 */
export interface MockAdapterOptions {
  /** Delay for simulated network requests (ms) */
  delay?: number;
  /** Simulate random failures */
  simulateErrors?: boolean;
  /** Error rate (0-1) */
  errorRate?: number;
}

/**
 * Base mock adapter
 */
export abstract class MockPlatformAdapter extends BasePlatformAdapter {
  protected mockOptions: Required<MockAdapterOptions>;

  constructor(
    config: PlatformConfig,
    options: MockAdapterOptions = {}
  ) {
    super(config, { debug: true, ...options });
    
    this.mockOptions = {
      delay: 500,
      simulateErrors: false,
      errorRate: 0.1,
      ...options,
    };
  }

  protected async mockDelay(): Promise<void> {
    await this.delay(this.mockOptions.delay);
  }

  protected shouldFail(): boolean {
    return this.mockOptions.simulateErrors && 
           Math.random() < this.mockOptions.errorRate;
  }

  protected generateId(): string {
    return `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Authentication (Mock)
  // ═══════════════════════════════════════════════════════════════════════════════

  async authenticate(): Promise<AuthResult> {
    await this.mockDelay();

    if (this.shouldFail()) {
      this._status = 'error';
      return {
        success: false,
        error: 'Mock authentication failed',
      };
    }

    this.setAuth(
      'mock-access-token',
      'mock-refresh-token',
      3600
    );

    return {
      success: true,
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      userInfo: {
        id: 'mock-user-123',
        email: 'teacher@example.com',
        name: 'Mock Teacher',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher',
      },
    };
  }

  protected async performTokenRefresh(): Promise<AuthResult> {
    return this.authenticate();
  }

  protected async performDisconnect(): Promise<void> {
    this.log('Mock disconnected');
  }
}

/**
 * Mock Live Platform Adapter
 */
export class MockLiveAdapter extends MockPlatformAdapter implements ILivePlatform {
  
  readonly capabilities: LiveCapabilities = {
    authentication: true,
    realtimeSync: true,
    webhooks: true,
    offlineSupport: false,
    liveStreaming: true,
    recording: true,
    screenShare: true,
    chat: true,
    breakoutRooms: true,
    whiteboard: true,
    attendance: true,
    scheduling: true,
    maxParticipants: 100,
    maxDuration: 240,
  };

  private sessions = new Map<string, LiveSession>();
  private participants = new Map<string, Participant[]>();
  private chatMessages = new Map<string, ChatMessage[]>();

  // ═══════════════════════════════════════════════════════════════════════════════
  // Live Session Management
  // ═══════════════════════════════════════════════════════════════════════════════

  async scheduleSession(details: SessionDetails): Promise<LiveSession> {
    await this.mockDelay();
    
    if (this.shouldFail()) {
      throw new Error('Mock: Failed to schedule session');
    }

    const session: LiveSession = {
      id: this.generateId(),
      title: details.title,
      description: details.description,
      provider: 'mock-live',
      status: 'scheduled',
      scheduledAt: details.scheduledAt,
      duration: details.duration,
      joinUrl: `https://mock-platform.example.com/join/${this.generateId()}`,
      hostUrl: `https://mock-platform.example.com/host/${this.generateId()}`,
      shareableLink: `https://mock-platform.example.com/share/${this.generateId()}`,
      settings: details.settings,
      maxParticipants: 100,
    };

    this.sessions.set(session.id, session);
    this.participants.set(session.id, []);
    this.chatMessages.set(session.id, []);

    this.log('Session scheduled:', session.id);
    return session;
  }

  async startSession(sessionId: string): Promise<{ hostUrl: string; joinUrl: string }> {
    await this.mockDelay();

    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'live';
    session.startedAt = new Date();
    
    return {
      hostUrl: session.hostUrl!,
      joinUrl: session.joinUrl,
    };
  }

  async joinSession(sessionId: string): Promise<{ joinUrl: string }> {
    await this.mockDelay();

    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    return {
      joinUrl: session.joinUrl,
    };
  }

  async endSession(sessionId: string): Promise<void> {
    await this.mockDelay();

    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'ended';
      session.endedAt = new Date();
    }
  }

  async getSession(sessionId: string): Promise<LiveSession> {
    await this.mockDelay();

    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    return { ...session };
  }

  async listSessions(options?: {
    status?: LiveSession['status'];
    from?: Date;
    to?: Date;
  }): Promise<LiveSession[]> {
    await this.mockDelay();

    let sessions = Array.from(this.sessions.values());

    if (options?.status) {
      sessions = sessions.filter(s => s.status === options.status);
    }

    if (options?.from) {
      sessions = sessions.filter(s => s.scheduledAt && s.scheduledAt >= options.from!);
    }

    if (options?.to) {
      sessions = sessions.filter(s => s.scheduledAt && s.scheduledAt <= options.to!);
    }

    return sessions;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Participants & Chat
  // ═══════════════════════════════════════════════════════════════════════════════

  async getParticipants(sessionId: string): Promise<Participant[]> {
    await this.mockDelay();

    return this.participants.get(sessionId) || [];
  }

  async sendChat(sessionId: string, message: string): Promise<void> {
    await this.mockDelay();

    const messages = this.chatMessages.get(sessionId) || [];
    messages.push({
      id: this.generateId(),
      participantId: 'teacher',
      participantName: 'Teacher',
      message,
      timestamp: new Date(),
      type: 'text',
    });
    this.chatMessages.set(sessionId, messages);
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    await this.mockDelay();

    return this.chatMessages.get(sessionId) || [];
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Screen Share & Recording
  // ═══════════════════════════════════════════════════════════════════════════════

  async startScreenShare(sessionId: string): Promise<void> {
    await this.mockDelay();
    this.log('Screen sharing started for session:', sessionId);
  }

  async stopScreenShare(sessionId: string): Promise<void> {
    await this.mockDelay();
    this.log('Screen sharing stopped for session:', sessionId);
  }

  async startRecording(sessionId: string): Promise<void> {
    await this.mockDelay();
    this.log('Recording started for session:', sessionId);
  }

  async stopRecording(sessionId: string): Promise<{ recordingUrl: string }> {
    await this.mockDelay();

    return {
      recordingUrl: `https://mock-platform.example.com/recordings/${this.generateId()}.mp4`,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Attendance
  // ═══════════════════════════════════════════════════════════════════════════════

  async getAttendance(sessionId: string): Promise<AttendanceRecord[]> {
    await this.mockDelay();

    // Generate mock attendance
    return [
      {
        participantId: 'student-1',
        participantName: 'Alice Johnson',
        email: 'alice@example.com',
        joinedAt: new Date(Date.now() - 3600000),
        leftAt: new Date(),
        duration: 3600,
      },
      {
        participantId: 'student-2',
        participantName: 'Bob Smith',
        email: 'bob@example.com',
        joinedAt: new Date(Date.now() - 3500000),
        leftAt: new Date(),
        duration: 3500,
      },
    ];
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Session Management
  // ═══════════════════════════════════════════════════════════════════════════════

  async deleteSession(sessionId: string): Promise<void> {
    await this.mockDelay();

    this.sessions.delete(sessionId);
    this.participants.delete(sessionId);
    this.chatMessages.delete(sessionId);
  }

  async updateSession(sessionId: string, updates: Partial<SessionDetails>): Promise<LiveSession> {
    await this.mockDelay();

    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    if (updates.title) session.title = updates.title;
    if (updates.description) session.description = updates.description;
    if (updates.scheduledAt) session.scheduledAt = updates.scheduledAt;
    if (updates.duration) session.duration = updates.duration;
    if (updates.settings) session.settings = { ...session.settings, ...updates.settings };

    return { ...session };
  }
}

/**
 * Mock Content Platform Adapter
 */
export class MockContentAdapter extends MockPlatformAdapter implements IContentPlatform {
  
  readonly capabilities: ContentCapabilities = {
    authentication: true,
    realtimeSync: true,
    webhooks: false,
    offlineSupport: false,
    search: true,
    importContent: true,
    exportContent: true,
    createFromTemplate: true,
    preview: true,
    download: true,
    share: true,
  };

  private contentItems: ContentItem[] = [];

  constructor(config: PlatformConfig, options?: MockAdapterOptions) {
    super(config, options);
    
    // Seed with mock content
    this.seedMockContent();
  }

  private seedMockContent(): void {
    this.contentItems = [
      {
        id: 'mock-content-1',
        title: 'Introduction to Algebra',
        description: 'Basic algebraic concepts for grade 8',
        type: 'lesson',
        thumbnailUrl: 'https://placehold.co/300x200?text=Algebra',
        sourceUrl: 'https://mock-content.example.com/1',
        author: { name: 'Math Expert' },
        tags: ['math', 'algebra', 'grade-8'],
        subject: 'Mathematics',
        gradeLevel: 'Grade 8',
        createdAt: new Date(Date.now() - 86400000 * 30),
        metadata: {},
      },
      {
        id: 'mock-content-2',
        title: 'Photosynthesis Worksheet',
        description: 'Practice worksheet on photosynthesis',
        type: 'worksheet',
        thumbnailUrl: 'https://placehold.co/300x200?text=Biology',
        sourceUrl: 'https://mock-content.example.com/2',
        author: { name: 'Science Teacher' },
        tags: ['biology', 'photosynthesis', 'grade-7'],
        subject: 'Biology',
        gradeLevel: 'Grade 7',
        createdAt: new Date(Date.now() - 86400000 * 15),
        metadata: {},
      },
    ];
  }

  async search(query: string, filters?: ContentFilters): Promise<{
    items: ContentItem[];
    total: number;
    hasMore: boolean;
  }> {
    await this.mockDelay();

    let items = this.contentItems;

    if (query) {
      const q = query.toLowerCase();
      items = items.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filters?.type) {
      items = items.filter(item => item.type === filters.type);
    }

    if (filters?.subject) {
      items = items.filter(item => item.subject === filters.subject);
    }

    return {
      items: items.slice(0, 20),
      total: items.length,
      hasMore: items.length > 20,
    };
  }

  async getContent(contentId: string): Promise<ContentItem> {
    await this.mockDelay();

    const item = this.contentItems.find(c => c.id === contentId);
    if (!item) {
      throw new Error('Content not found');
    }

    return item;
  }

  async importContent(contentId: string): Promise<ImportResult> {
    await this.mockDelay();

    const item = this.contentItems.find(c => c.id === contentId);
    if (!item) {
      return {
        success: false,
        error: 'Content not found',
      };
    }

    return {
      success: true,
      contentId: item.id,
      localUrl: `/content/imported/${item.id}`,
    };
  }

  async exportContent(contentId: string): Promise<{ url: string; expiresAt: Date }> {
    await this.mockDelay();

    return {
      url: `https://mock-export.example.com/${contentId}`,
      expiresAt: new Date(Date.now() + 86400000), // 24 hours
    };
  }

  async createFromTemplate(templateId: string, data: Record<string, unknown>): Promise<ContentItem> {
    await this.mockDelay();

    const newItem: ContentItem = {
      id: this.generateId(),
      title: (data.title as string) || 'Untitled',
      description: (data.description as string) || '',
      type: 'lesson',
      sourceUrl: `https://mock-content.example.com/${this.generateId()}`,
      tags: [],
      createdAt: new Date(),
      metadata: { templateId, ...data },
    };

    this.contentItems.push(newItem);
    return newItem;
  }

  async getTemplates(): Promise<ContentItem[]> {
    await this.mockDelay();
    return this.contentItems.filter(c => c.metadata.isTemplate);
  }

  async previewContent(contentId: string): Promise<{
    thumbnailUrl?: string;
    previewUrl?: string;
    metadata: Record<string, unknown>;
  }> {
    await this.mockDelay();

    const item = this.contentItems.find(c => c.id === contentId);
    if (!item) {
      throw new Error('Content not found');
    }

    return {
      thumbnailUrl: item.thumbnailUrl,
      previewUrl: item.previewUrl,
      metadata: item.metadata,
    };
  }

  async downloadContent(contentId: string): Promise<Blob> {
    await this.mockDelay();

    // Return a mock blob
    return new Blob(['Mock content data'], { type: 'application/pdf' });
  }

  async getUserContent(): Promise<ContentItem[]> {
    await this.mockDelay();
    return this.contentItems;
  }
}

/**
 * Mock Social Platform Adapter
 */
export class MockSocialAdapter extends MockPlatformAdapter implements ISocialPlatform {
  
  readonly capabilities: SocialCapabilities = {
    authentication: true,
    realtimeSync: true,
    webhooks: false,
    offlineSupport: false,
    post: true,
    schedule: true,
    analytics: true,
    mediaUpload: true,
    characterLimit: 280,
    supportedMediaTypes: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4'],
  };

  private posts: Map<string, PostResult> = new Map();
  private scheduledPosts: Array<{ id: string; content: SocialPost; scheduledAt: Date }> = [];

  async post(content: SocialPost): Promise<PostResult> {
    await this.mockDelay();

    if (content.text.length > (this.capabilities.characterLimit || 280)) {
      throw new Error('Content exceeds character limit');
    }

    const result: PostResult = {
      id: this.generateId(),
      url: `https://mock-social.example.com/post/${this.generateId()}`,
      postedAt: new Date(),
      platform: 'mock-social',
    };

    this.posts.set(result.id, result);
    return result;
  }

  async schedulePost(content: SocialPost): Promise<{ scheduledId: string; scheduledAt: Date }> {
    await this.mockDelay();

    const scheduledId = this.generateId();
    const scheduledAt = content.scheduledAt || new Date(Date.now() + 3600000);

    this.scheduledPosts.push({
      id: scheduledId,
      content,
      scheduledAt,
    });

    return { scheduledId, scheduledAt };
  }

  async cancelScheduledPost(scheduledId: string): Promise<void> {
    await this.mockDelay();

    const index = this.scheduledPosts.findIndex(p => p.id === scheduledId);
    if (index > -1) {
      this.scheduledPosts.splice(index, 1);
    }
  }

  async listScheduledPosts(): Promise<Array<{ id: string; content: SocialPost; scheduledAt: Date }>> {
    await this.mockDelay();
    return this.scheduledPosts;
  }

  async getAnalytics(postId: string): Promise<SocialAnalytics> {
    await this.mockDelay();

    return {
      postId,
      impressions: Math.floor(Math.random() * 10000),
      engagements: Math.floor(Math.random() * 1000),
      likes: Math.floor(Math.random() * 500),
      comments: Math.floor(Math.random() * 100),
      shares: Math.floor(Math.random() * 50),
      clicks: Math.floor(Math.random() * 200),
      updatedAt: new Date(),
    };
  }

  async getAccountAnalytics(period: { from: Date; to: Date }): Promise<{
    followers: number;
    posts: number;
    totalImpressions: number;
    totalEngagements: number;
  }> {
    await this.mockDelay();

    return {
      followers: Math.floor(Math.random() * 10000),
      posts: this.posts.size,
      totalImpressions: Math.floor(Math.random() * 100000),
      totalEngagements: Math.floor(Math.random() * 10000),
    };
  }

  async deletePost(postId: string): Promise<void> {
    await this.mockDelay();
    this.posts.delete(postId);
  }

  async uploadMedia(file: Blob): Promise<{ url: string; mediaId: string }> {
    await this.mockDelay();

    return {
      url: `https://mock-cdn.example.com/media/${this.generateId()}`,
      mediaId: this.generateId(),
    };
  }
}
