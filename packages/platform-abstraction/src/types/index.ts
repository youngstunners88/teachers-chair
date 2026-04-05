/**
 * Platform Abstraction Layer - Core Types
 * 
 * This module defines the universal interfaces for all platform integrations.
 * Any platform (live streaming, content, social, LMS) must implement these interfaces.
 */

import { z } from 'zod';

// ═══════════════════════════════════════════════════════════════════════════════
// Enums & Constants
// ═══════════════════════════════════════════════════════════════════════════════

export const PlatformCategory = {
  LIVE: 'live',
  CONTENT: 'content',
  SOCIAL: 'social',
  LMS: 'lms',
  COMMUNICATION: 'communication',
} as const;

export type PlatformCategory = typeof PlatformCategory[keyof typeof PlatformCategory];

export const PlatformStatus = {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
  CONNECTING: 'connecting',
} as const;

export type PlatformStatus = typeof PlatformStatus[keyof typeof PlatformStatus];

// ═══════════════════════════════════════════════════════════════════════════════
// Base Platform Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Base configuration for all platforms
 */
export interface PlatformConfig {
  /** Unique platform identifier */
  id: string;
  /** Display name */
  name: string;
  /** Platform category */
  category: PlatformCategory;
  /** Platform description */
  description: string;
  /** Icon URL or identifier */
  icon?: string;
  /** Brand color */
  brandColor?: string;
  /** Supported regions */
  supportedRegions?: string[];
  /** Whether platform is enabled */
  enabled: boolean;
}

/**
 * Authentication result
 */
export interface AuthResult {
  success: boolean;
  /** Access token */
  accessToken?: string;
  /** Refresh token */
  refreshToken?: string;
  /** Token expiration timestamp */
  expiresAt?: number;
  /** User info from platform */
  userInfo?: {
    id: string;
    email?: string;
    name?: string;
    avatar?: string;
  };
  /** Error message if failed */
  error?: string;
}

/**
 * Base capabilities that all platforms may have
 */
export interface BaseCapabilities {
  /** Platform supports authentication */
  authentication: boolean;
  /** Platform supports real-time sync */
  realtimeSync: boolean;
  /** Platform supports webhooks */
  webhooks: boolean;
  /** Platform supports offline mode */
  offlineSupport: boolean;
}

/**
 * Universal platform interface
 * All platform adapters must implement this
 */
export interface IPlatform {
  /** Platform configuration */
  readonly config: PlatformConfig;
  
  /** Current connection status */
  readonly status: PlatformStatus;
  
  /** Platform capabilities */
  readonly capabilities: BaseCapabilities;
  
  /**
   * Authenticate with the platform
   */
  authenticate(): Promise<AuthResult>;
  
  /**
   * Check if currently authenticated
   */
  isAuthenticated(): boolean;
  
  /**
   * Disconnect from platform
   */
  disconnect(): Promise<void>;
  
  /**
   * Get platform status
   */
  getStatus(): Promise<PlatformStatus>;
  
  /**
   * Refresh authentication if needed
   */
  refreshAuth(): Promise<AuthResult>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Live Streaming Platform Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Live streaming capabilities
 */
export interface LiveCapabilities extends BaseCapabilities {
  liveStreaming: true;
  recording: boolean;
  screenShare: boolean;
  chat: boolean;
  breakoutRooms: boolean;
  whiteboard: boolean;
  attendance: boolean;
  scheduling: boolean;
  maxParticipants?: number;
  maxDuration?: number;
}

/**
 * Session/Meeting details
 */
export interface SessionDetails {
  title: string;
  description?: string;
  scheduledAt?: Date;
  duration?: number;
  timezone?: string;
  settings?: {
    enableChat?: boolean;
    enableRecording?: boolean;
    enableWaitingRoom?: boolean;
    password?: string;
  };
}

/**
 * Live session object
 */
export interface LiveSession {
  id: string;
  title: string;
  description?: string;
  provider: string;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  scheduledAt?: Date;
  startedAt?: Date;
  endedAt?: Date;
  duration?: number;
  joinUrl: string;
  hostUrl?: string;
  shareableLink: string;
  recordingUrl?: string;
  settings: SessionDetails['settings'];
  participantCount?: number;
  maxParticipants?: number;
}

/**
 * Participant in a live session
 */
export interface Participant {
  id: string;
  name: string;
  email?: string;
  role: 'host' | 'co-host' | 'participant';
  joinedAt: Date;
  leftAt?: Date;
  isScreenSharing: boolean;
  isVideoOn: boolean;
  isAudioOn: boolean;
}

/**
 * Chat message in live session
 */
export interface ChatMessage {
  id: string;
  participantId: string;
  participantName: string;
  message: string;
  timestamp: Date;
  type: 'text' | 'file' | 'system';
}

/**
 * Attendance record
 */
export interface AttendanceRecord {
  participantId: string;
  participantName: string;
  email?: string;
  joinedAt: Date;
  leftAt?: Date;
  duration: number;
}

/**
 * Live streaming platform interface
 * For: ClassIn, Zoom, Google Meet, Microsoft Teams, etc.
 */
export interface ILivePlatform extends IPlatform {
  readonly capabilities: LiveCapabilities;
  
  /**
   * Schedule a new live session
   */
  scheduleSession(details: SessionDetails): Promise<LiveSession>;
  
  /**
   * Start a scheduled session
   */
  startSession(sessionId: string): Promise<{ hostUrl: string; joinUrl: string }>;
  
  /**
   * Join an existing session
   */
  joinSession(sessionId: string): Promise<{ joinUrl: string }>;
  
  /**
   * End a session
   */
  endSession(sessionId: string): Promise<void>;
  
  /**
   * Get session details
   */
  getSession(sessionId: string): Promise<LiveSession>;
  
  /**
   * List all sessions
   */
  listSessions(options?: {
    status?: LiveSession['status'];
    from?: Date;
    to?: Date;
  }): Promise<LiveSession[]>;
  
  /**
   * Get participants in a session
   */
  getParticipants(sessionId: string): Promise<Participant[]>;
  
  /**
   * Send chat message
   */
  sendChat(sessionId: string, message: string): Promise<void>;
  
  /**
   * Get chat messages
   */
  getChatMessages(sessionId: string, options?: {
    since?: Date;
    limit?: number;
  }): Promise<ChatMessage[]>;
  
  /**
   * Start screen sharing
   */
  startScreenShare(sessionId: string): Promise<void>;
  
  /**
   * Stop screen sharing
   */
  stopScreenShare(sessionId: string): Promise<void>;
  
  /**
   * Start recording
   */
  startRecording(sessionId: string): Promise<void>;
  
  /**
   * Stop recording
   */
  stopRecording(sessionId: string): Promise<{ recordingUrl: string }>;
  
  /**
   * Get attendance report
   */
  getAttendance(sessionId: string): Promise<AttendanceRecord[]>;
  
  /**
   * Delete a scheduled session
   */
  deleteSession(sessionId: string): Promise<void>;
  
  /**
   * Update session details
   */
  updateSession(sessionId: string, updates: Partial<SessionDetails>): Promise<LiveSession>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Content Platform Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Content capabilities
 */
export interface ContentCapabilities extends BaseCapabilities {
  search: boolean;
  importContent: boolean;
  exportContent: boolean;
  createFromTemplate: boolean;
  preview: boolean;
  download: boolean;
  share: boolean;
}

/**
 * Content types
 */
export type ContentType = 
  | 'lesson'
  | 'worksheet'
  | 'presentation'
  | 'video'
  | 'quiz'
  | 'image'
  | 'document'
  | 'interactive';

/**
 * Content item from external platform
 */
export interface ContentItem {
  id: string;
  title: string;
  description?: string;
  type: ContentType;
  thumbnailUrl?: string;
  previewUrl?: string;
  downloadUrl?: string;
  sourceUrl: string;
  author?: {
    name: string;
    avatar?: string;
  };
  tags: string[];
  subject?: string;
  gradeLevel?: string;
  language?: string;
  createdAt: Date;
  updatedAt?: Date;
  metadata: Record<string, unknown>;
}

/**
 * Content search filters
 */
export interface ContentFilters {
  query?: string;
  type?: ContentType;
  subject?: string;
  gradeLevel?: string;
  language?: string;
  tags?: string[];
  author?: string;
  dateFrom?: Date;
  dateTo?: Date;
  sortBy?: 'relevance' | 'date' | 'popularity';
}

/**
 * Content import result
 */
export interface ImportResult {
  success: boolean;
  contentId?: string;
  localUrl?: string;
  error?: string;
}

/**
 * Content platform interface
 * For: Canva, Twinkl, Pinterest, Skool, etc.
 */
export interface IContentPlatform extends IPlatform {
  readonly capabilities: ContentCapabilities;
  
  /**
   * Search for content
   */
  search(query: string, filters?: ContentFilters): Promise<{
    items: ContentItem[];
    total: number;
    hasMore: boolean;
  }>;
  
  /**
   * Get content by ID
   */
  getContent(contentId: string): Promise<ContentItem>;
  
  /**
   * Import content to Teacher's Chair
   */
  importContent(contentId: string): Promise<ImportResult>;
  
  /**
   * Export content from Teacher's Chair
   */
  exportContent(contentId: string): Promise<{
    url: string;
    expiresAt: Date;
  }>;
  
  /**
   * Create content from template
   */
  createFromTemplate(templateId: string, data: Record<string, unknown>): Promise<ContentItem>;
  
  /**
   * Get available templates
   */
  getTemplates(filters?: ContentFilters): Promise<ContentItem[]>;
  
  /**
   * Preview content before importing
   */
  previewContent(contentId: string): Promise<{
    thumbnailUrl?: string;
    previewUrl?: string;
    metadata: Record<string, unknown>;
  }>;
  
  /**
   * Download content
   */
  downloadContent(contentId: string, format?: string): Promise<Blob>;
  
  /**
   * Get user's content from platform
   */
  getUserContent(): Promise<ContentItem[]>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Social Platform Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Social capabilities
 */
export interface SocialCapabilities extends BaseCapabilities {
  post: boolean;
  schedule: boolean;
  analytics: boolean;
  mediaUpload: boolean;
  characterLimit?: number;
  supportedMediaTypes: string[];
}

/**
 * Social post content
 */
export interface SocialPost {
  text: string;
  mediaUrls?: string[];
  hashtags?: string[];
  mentions?: string[];
  link?: string;
  scheduledAt?: Date;
}

/**
 * Posted content result
 */
export interface PostResult {
  id: string;
  url: string;
  postedAt: Date;
  platform: string;
}

/**
 * Social analytics
 */
export interface SocialAnalytics {
  postId: string;
  impressions: number;
  engagements: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  updatedAt: Date;
}

/**
 * Social platform interface
 * For: Twitter, Facebook, Instagram, LinkedIn, TikTok, WhatsApp, etc.
 */
export interface ISocialPlatform extends IPlatform {
  readonly capabilities: SocialCapabilities;
  
  /**
   * Post content immediately
   */
  post(content: SocialPost): Promise<PostResult>;
  
  /**
   * Schedule a post for later
   */
  schedulePost(content: SocialPost): Promise<{
    scheduledId: string;
    scheduledAt: Date;
  }>;
  
  /**
   * Cancel scheduled post
   */
  cancelScheduledPost(scheduledId: string): Promise<void>;
  
  /**
   * List scheduled posts
   */
  listScheduledPosts(): Promise<Array<{
    id: string;
    content: SocialPost;
    scheduledAt: Date;
  }>>;
  
  /**
   * Get analytics for a post
   */
  getAnalytics(postId: string): Promise<SocialAnalytics>;
  
  /**
   * Get account analytics
   */
  getAccountAnalytics(period: {
    from: Date;
    to: Date;
  }): Promise<{
    followers: number;
    posts: number;
    totalImpressions: number;
    totalEngagements: number;
  }>;
  
  /**
   * Delete a post
   */
  deletePost(postId: string): Promise<void>;
  
  /**
   * Upload media
   */
  uploadMedia(file: Blob): Promise<{ url: string; mediaId: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LMS Platform Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * LMS capabilities
 */
export interface LmsCapabilities extends BaseCapabilities {
  classes: boolean;
  assignments: boolean;
  grades: boolean;
  students: boolean;
  calendar: boolean;
  materials: boolean;
}

/**
 * Class/Course in LMS
 */
export interface LmsClass {
  id: string;
  name: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  students: number;
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }[];
}

/**
 * Student in LMS
 */
export interface LmsStudent {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  classes: string[];
}

/**
 * Assignment in LMS
 */
export interface LmsAssignment {
  id: string;
  title: string;
  description?: string;
  classId: string;
  dueDate?: Date;
  maxPoints?: number;
  attachments?: string[];
}

/**
 * LMS platform interface
 * For: Google Classroom, Canvas, Moodle, Blackboard, etc.
 */
export interface ILmsPlatform extends IPlatform {
  readonly capabilities: LmsCapabilities;
  
  /**
   * List classes
   */
  listClasses(): Promise<LmsClass[]>;
  
  /**
   * Get class details
   */
  getClass(classId: string): Promise<LmsClass>;
  
  /**
   * List students in class
   */
  listStudents(classId: string): Promise<LmsStudent[]>;
  
  /**
   * Create assignment
   */
  createAssignment(assignment: Omit<LmsAssignment, 'id'>): Promise<LmsAssignment>;
  
  /**
   * List assignments
   */
  listAssignments(classId: string): Promise<LmsAssignment[]>;
  
  /**
   * Post grade
   */
  postGrade(
    assignmentId: string,
    studentId: string,
    grade: { score: number; feedback?: string }
  ): Promise<void>;
  
  /**
   * Get grades
   */
  getGrades(assignmentId: string): Promise<Array<{
    studentId: string;
    score: number;
    feedback?: string;
    submittedAt?: Date;
  }>>;
  
  /**
   * Sync with calendar
   */
  syncCalendar(): Promise<{
    events: Array<{
      id: string;
      title: string;
      start: Date;
      end: Date;
      classId?: string;
    }>;
  }>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Union Types
// ═══════════════════════════════════════════════════════════════════════════════

export type Platform = ILivePlatform | IContentPlatform | ISocialPlatform | ILmsPlatform;

export type PlatformAdapter = IPlatform;
