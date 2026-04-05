/**
 * ClassIn Platform Adapter
 * 
 * Live streaming platform adapter for ClassIn
 * https://www.classin.com
 */

import { BasePlatformAdapter } from './base-adapter.js';
import type {
  ILivePlatform,
  LiveCapabilities,
  SessionDetails,
  LiveSession,
  Participant,
  ChatMessage,
  AttendanceRecord,
  AuthResult,
  PlatformConfig,
} from '../types/index.js';

/**
 * ClassIn configuration
 */
export interface ClassInConfig {
  apiKey: string;
  apiSecret: string;
  region?: 'global' | 'china';
}

/**
 * ClassIn platform adapter
 */
export class ClassInAdapter 
  extends BasePlatformAdapter 
  implements ILivePlatform {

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
    maxDuration: 240, // 4 hours
  };

  private apiBaseUrl: string;
  private classInConfig: ClassInConfig;

  constructor(
    config: PlatformConfig,
    classInConfig: ClassInConfig,
    options?: { debug?: boolean }
  ) {
    super(config, options);
    this.classInConfig = classInConfig;
    this.apiBaseUrl = classInConfig.region === 'china' 
      ? 'https://api.eeo.cn' 
      : 'https://api.classin.com';
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Authentication
  // ═══════════════════════════════════════════════════════════════════════════════

  async authenticate(): Promise<AuthResult> {
    try {
      this._status = 'connecting';
      
      // ClassIn uses API key + secret for authentication
      const timestamp = Math.floor(Date.now() / 1000);
      const sign = await this.generateSignature(timestamp);

      const response = await this.publicRequest<{
        error_info: { error_code: number; error_message: string };
        data?: {
          token: string;
          expires_in: number;
        };
      }>(`${this.apiBaseUrl}/auth/token`, {
        method: 'POST',
        body: JSON.stringify({
          sid: this.classInConfig.apiKey,
          timestamp,
          sign,
        }),
      });

      if (response.error_info.error_code !== 0) {
        this._status = 'error';
        return {
          success: false,
          error: response.error_info.error_message,
        };
      }

      if (response.data) {
        this.setAuth(
          response.data.token,
          undefined,
          response.data.expires_in
        );

        return {
          success: true,
          accessToken: response.data.token,
          expiresAt: Date.now() + response.data.expires_in * 1000,
        };
      }

      this._status = 'error';
      return {
        success: false,
        error: 'Invalid response from ClassIn',
      };
    } catch (error) {
      this._status = 'error';
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
      };
    }
  }

  protected async performTokenRefresh(): Promise<AuthResult> {
    // ClassIn tokens don't refresh, re-authenticate
    return this.authenticate();
  }

  protected async performDisconnect(): Promise<void> {
    // ClassIn doesn't have a logout endpoint
    this.log('Disconnected from ClassIn');
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Live Session Management
  // ═══════════════════════════════════════════════════════════════════════════════

  async scheduleSession(details: SessionDetails): Promise<LiveSession> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        course_id: string;
        class_id: string;
        start_time: number;
        end_time: number;
        teacher_url: string;
        student_url: string;
      };
    }>(`${this.apiBaseUrl}/course/create`, {
      method: 'POST',
      body: JSON.stringify({
        course_name: details.title,
        expiry_time: details.scheduledAt 
          ? Math.floor(details.scheduledAt.getTime() / 1000) + (details.duration || 3600)
          : undefined,
        ...details.settings,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    const data = response.data!;
    
    return {
      id: data.course_id,
      title: details.title,
      description: details.description,
      provider: 'classin',
      status: 'scheduled',
      scheduledAt: details.scheduledAt,
      duration: details.duration,
      joinUrl: data.student_url,
      hostUrl: data.teacher_url,
      shareableLink: data.student_url,
      settings: details.settings,
    };
  }

  async startSession(sessionId: string): Promise<{ hostUrl: string; joinUrl: string }> {
    this.ensureAuthenticated();

    // In ClassIn, the teacher URL is the host URL
    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        teacher_url: string;
        student_url: string;
      };
    }>(`${this.apiBaseUrl}/course/enter`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
        role: 1, // 1 = teacher
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return {
      hostUrl: response.data!.teacher_url,
      joinUrl: response.data!.student_url,
    };
  }

  async joinSession(sessionId: string): Promise<{ joinUrl: string }> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        student_url: string;
      };
    }>(`${this.apiBaseUrl}/course/enter`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
        role: 0, // 0 = student
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return {
      joinUrl: response.data!.student_url,
    };
  }

  async endSession(sessionId: string): Promise<void> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
    }>(`${this.apiBaseUrl}/course/end`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }
  }

  async getSession(sessionId: string): Promise<LiveSession> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        course_id: string;
        course_name: string;
        start_time: number;
        end_time: number;
        status: number;
        teacher_url: string;
        student_url: string;
      };
    }>(`${this.apiBaseUrl}/course/info`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    const data = response.data!;
    
    return {
      id: data.course_id,
      title: data.course_name,
      provider: 'classin',
      status: this.mapStatus(data.status),
      scheduledAt: new Date(data.start_time * 1000),
      duration: (data.end_time - data.start_time) / 60,
      joinUrl: data.student_url,
      hostUrl: data.teacher_url,
      shareableLink: data.student_url,
      settings: {},
    };
  }

  async listSessions(options?: {
    status?: LiveSession['status'];
    from?: Date;
    to?: Date;
  }): Promise<LiveSession[]> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        list: Array<{
          course_id: string;
          course_name: string;
          start_time: number;
          end_time: number;
          status: number;
        }>;
      };
    }>(`${this.apiBaseUrl}/course/list`, {
      method: 'POST',
      body: JSON.stringify({
        begin_time: options?.from ? Math.floor(options.from.getTime() / 1000) : undefined,
        end_time: options?.to ? Math.floor(options.to.getTime() / 1000) : undefined,
        status: options?.status ? this.mapStatusToCode(options.status) : undefined,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return (response.data?.list || []).map(item => ({
      id: item.course_id,
      title: item.course_name,
      provider: 'classin',
      status: this.mapStatus(item.status),
      scheduledAt: new Date(item.start_time * 1000),
      duration: (item.end_time - item.start_time) / 60,
      joinUrl: '', // Would need separate call
      shareableLink: '',
      settings: {},
    }));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Participants & Chat
  // ═══════════════════════════════════════════════════════════════════════════════

  async getParticipants(sessionId: string): Promise<Participant[]> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        list: Array<{
          uid: string;
          name: string;
          role: number;
          join_time: number;
        }>;
      };
    }>(`${this.apiBaseUrl}/course/students`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return (response.data?.list || []).map(item => ({
      id: item.uid,
      name: item.name,
      role: item.role === 1 ? 'host' : item.role === 2 ? 'co-host' : 'participant',
      joinedAt: new Date(item.join_time * 1000),
      isScreenSharing: false,
      isVideoOn: true,
      isAudioOn: true,
    }));
  }

  async sendChat(sessionId: string, message: string): Promise<void> {
    // ClassIn chat is handled within the classroom
    this.log('Chat is handled within ClassIn classroom UI');
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    // ClassIn chat history is not available via API
    return [];
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Screen Share & Recording
  // ═══════════════════════════════════════════════════════════════════════════════

  async startScreenShare(sessionId: string): Promise<void> {
    // Screen share is handled within ClassIn UI
    this.log('Screen share is handled within ClassIn classroom UI');
  }

  async stopScreenShare(sessionId: string): Promise<void> {
    // Screen share is handled within ClassIn UI
    this.log('Screen share is handled within ClassIn classroom UI');
  }

  async startRecording(sessionId: string): Promise<void> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
    }>(`${this.apiBaseUrl}/course/record/start`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }
  }

  async stopRecording(sessionId: string): Promise<{ recordingUrl: string }> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        record_url: string;
      };
    }>(`${this.apiBaseUrl}/course/record/stop`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return {
      recordingUrl: response.data?.record_url || '',
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Attendance
  // ═══════════════════════════════════════════════════════════════════════════════

  async getAttendance(sessionId: string): Promise<AttendanceRecord[]> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
      data?: {
        list: Array<{
          uid: string;
          name: string;
          join_time: number;
          leave_time: number;
          duration: number;
        }>;
      };
    }>(`${this.apiBaseUrl}/course/attendance`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return (response.data?.list || []).map(item => ({
      participantId: item.uid,
      participantName: item.name,
      joinedAt: new Date(item.join_time * 1000),
      leftAt: new Date(item.leave_time * 1000),
      duration: item.duration,
    }));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Session Management
  // ═══════════════════════════════════════════════════════════════════════════════

  async deleteSession(sessionId: string): Promise<void> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
    }>(`${this.apiBaseUrl}/course/delete`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }
  }

  async updateSession(sessionId: string, updates: Partial<SessionDetails>): Promise<LiveSession> {
    this.ensureAuthenticated();

    const response = await this.request<{
      error_info: { error_code: number; error_message: string };
    }>(`${this.apiBaseUrl}/course/update`, {
      method: 'POST',
      body: JSON.stringify({
        course_id: sessionId,
        course_name: updates.title,
        ...updates.settings,
      }),
    });

    if (response.error_info.error_code !== 0) {
      throw new Error(response.error_info.error_message);
    }

    return this.getSession(sessionId);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Private Helpers
  // ═══════════════════════════════════════════════════════════════════════════════

  private ensureAuthenticated(): void {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated with ClassIn');
    }
  }

  private async generateSignature(timestamp: number): Promise<string> {
    // ClassIn signature generation
    const crypto = await import('crypto');
    const str = `${this.classInConfig.apiKey}${timestamp}${this.classInConfig.apiSecret}`;
    return crypto.createHash('md5').update(str).digest('hex');
  }

  private mapStatus(status: number): LiveSession['status'] {
    switch (status) {
      case 0: return 'scheduled';
      case 1: return 'live';
      case 2: return 'ended';
      case 3: return 'cancelled';
      default: return 'scheduled';
    }
  }

  private mapStatusToCode(status: LiveSession['status']): number {
    switch (status) {
      case 'scheduled': return 0;
      case 'live': return 1;
      case 'ended': return 2;
      case 'cancelled': return 3;
      default: return 0;
    }
  }
}
