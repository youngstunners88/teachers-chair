/**
 * Avaturn API Client
 * Photo-to-3D Avatar Generation
 * 
 * Avaturn converts photos into realistic 3D avatars
 * Docs: https://docs.avaturn.me/
 */

export interface AvaturnConfig {
  apiKey: string;
  baseUrl?: string;
}

export interface PhotoToAvatarRequest {
  /** Front-facing photo of person (base64 or URL) */
  photo: string;
  /** Avatar name */
  name?: string;
  /** Gender hint for better results */
  gender?: 'male' | 'female' | 'neutral';
  /** Style preset */
  style?: 'realistic' | 'stylized' | 'cartoon';
}

export interface AvatarGenerationResponse {
  /** Generation job ID */
  id: string;
  /** Current status */
  status: 'pending' | 'processing' | 'completed' | 'failed';
  /** GLB model URL (when completed) */
  modelUrl?: string;
  /** Avatar thumbnail URL */
  thumbnailUrl?: string;
  /** Error message if failed */
  error?: string;
  /** Progress percentage (0-100) */
  progress?: number;
}

export class AvaturnClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: AvaturnConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.avaturn.me/v1';
  }

  /**
   * Generate avatar from photo
   */
  async generateAvatar(request: PhotoToAvatarRequest): Promise<AvatarGenerationResponse> {
    const response = await fetch(`${this.baseUrl}/avatars`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        photo: request.photo,
        name: request.name || 'Teacher Avatar',
        gender: request.gender || 'neutral',
        style: request.style || 'realistic',
        export_format: 'glb',
        include_blendshapes: true, // For lip-sync
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `Avaturn API error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Check avatar generation status
   */
  async getStatus(jobId: string): Promise<AvatarGenerationResponse> {
    const response = await fetch(`${this.baseUrl}/avatars/${jobId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get avatar status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Poll until avatar is ready
   */
  async pollUntilComplete(
    jobId: string,
    onProgress?: (progress: number) => void,
    timeoutMs: number = 120000
  ): Promise<AvatarGenerationResponse> {
    const startTime = Date.now();
    const pollInterval = 2000; // 2 seconds

    while (Date.now() - startTime < timeoutMs) {
      const status = await this.getStatus(jobId);
      
      onProgress?.(status.progress || 0);

      if (status.status === 'completed') {
        return status;
      }

      if (status.status === 'failed') {
        throw new Error(status.error || 'Avatar generation failed');
      }

      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }

    throw new Error('Avatar generation timeout');
  }

  /**
   * Delete avatar
   */
  async deleteAvatar(jobId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/avatars/${jobId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete avatar: ${response.status}`);
    }
  }
}

// Alternative: Local Photo-to-Avatar using open-source models
export interface LocalAvatarGenerationOptions {
  /** Use local models instead of API */
  useLocal: boolean;
  /** Model checkpoint path */
  modelPath?: string;
  /** GPU device (cuda/cpu) */
  device?: 'cuda' | 'cpu';
}

/**
 * Mock client for development (no API key needed)
 */
export class MockAvaturnClient {
  async generateAvatar(request: PhotoToAvatarRequest): Promise<AvatarGenerationResponse> {
    // Simulate processing
    return {
      id: `mock_${Date.now()}`,
      status: 'processing',
      progress: 0,
    };
  }

  async getStatus(jobId: string): Promise<AvatarGenerationResponse> {
    // Simulate progress
    const progress = Math.min(100, Math.floor(Math.random() * 100));
    
    return {
      id: jobId,
      status: progress >= 100 ? 'completed' : 'processing',
      progress,
      modelUrl: progress >= 100 
        ? 'https://models.readyplayer.me/64bfa23f1db75f13dc500f20.glb'
        : undefined,
      thumbnailUrl: progress >= 100
        ? request.photo // Use original photo as thumbnail
        : undefined,
    };
  }

  async pollUntilComplete(
    jobId: string,
    onProgress?: (progress: number) => void
  ): Promise<AvatarGenerationResponse> {
    for (let progress = 0; progress <= 100; progress += 10) {
      onProgress?.(progress);
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return {
      id: jobId,
      status: 'completed',
      progress: 100,
      modelUrl: 'https://models.readyplayer.me/64bfa23f1db75f13dc500f20.glb',
    };
  }

  async deleteAvatar(): Promise<void> {
    // No-op
  }
}

// Factory function
export function createAvaturnClient(
  apiKey?: string,
  useMock: boolean = false
): AvaturnClient | MockAvaturnClient {
  if (useMock || !apiKey) {
    return new MockAvaturnClient();
  }
  return new AvaturnClient({ apiKey });
}

export default AvaturnClient;
