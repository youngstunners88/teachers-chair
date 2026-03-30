/**
 * Teacher's Command Center v7 - Platform Types
 */

export type UserRole = 'teacher' | 'admin' | 'student' | 'parent';

export interface Teacher {
  id: string;
  email: string;
  fullName: string;
  avatar?: string;
  bio?: string;
  subjects: string[];
  gradeLevels: string[];
  school?: string;
  location?: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
  preferences: TeacherPreferences;
}

export interface TeacherPreferences {
  defaultLiveProvider: 'classin' | 'paricall';
  contentPlugins: {
    canva: boolean;
    skool: boolean;
    twinkl: boolean;
    pinterest: boolean;
  };
  theme: 'light' | 'dark' | 'system';
}

export interface LiveClass {
  id: string;
  teacherId: string;
  title: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  scheduledAt: string;
  duration: number;
  provider: 'classin' | 'paricall';
  joinUrl: string;
  shareableLink: string;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  maxStudents?: number;
  isPublic: boolean;
  createdAt: string;
}

export type ContentSource = 'uploaded' | 'canva' | 'skool' | 'twinkl' | 'pinterest' | 'generated';

export interface ContentItem {
  id: string;
  teacherId: string;
  title: string;
  description?: string;
  source: ContentSource;
  subject: string;
  gradeLevel: string;
  tags: string[];
  url: string;
  pluginData?: CanvaData | SkoolData | TwinklData | PinterestData;
  isPublic: boolean;
  createdAt: string;
}

export interface CanvaData {
  designId: string;
  editUrl: string;
  previewUrl: string;
}

export interface SkoolData {
  communityId: string;
  postId?: string;
  authorName: string;
}

export interface TwinklResource {
  resourceId: string;
  title: string;
  description: string;
  category: string;
  ageRange: string;
  subject: string;
  previewUrl: string;
  downloadUrl?: string;
  rating: number;
  isPremium: boolean;
}

export interface TwinklData extends TwinklResource {
  importedAt: string;
}

export interface PinterestPin {
  pinId: string;
  title: string;
  description: string;
  imageUrl: string;
  link?: string;
  boardId: string;
  boardName: string;
  saves: number;
}

export interface PinterestData extends PinterestPin {
  pinnedAt: string;
}

export type SocialPlatform = 'native' | 'twitter' | 'facebook' | 'instagram' | 'tiktok' | 'linkedin' | 'whatsapp' | 'email';

export interface SocialShareData {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  hashtags?: string[];
}

export interface FundingPool {
  id: string;
  teacherId: string;
  name: string;
  goalAmount: number;
  currentAmount: number;
  status: 'active' | 'paused' | 'completed';
  canisterId: string;
}

export interface FeatureFlags {
  phase1LiveStudio: boolean;
  phase1CanvaPlugin: boolean;
  phase1SkoolPlugin: boolean;
  phase1TwinklPlugin: boolean;
  phase1PinterestPlugin: boolean;
  phase1SocialShare: boolean;
  phase1AiAgents: boolean;
  phase2FundingPool: boolean;
  phase2Governance: boolean;
  phase2CkUsdc: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  phase1LiveStudio: true,
  phase1CanvaPlugin: true,
  phase1SkoolPlugin: true,
  phase1TwinklPlugin: true,
  phase1PinterestPlugin: true,
  phase1SocialShare: true,
  phase1AiAgents: true,
  phase2FundingPool: false,
  phase2Governance: false,
  phase2CkUsdc: false,
};
