/**
 * MuseTalk Client
 * Real-time high-quality lip synchronization
 * 
 * MuseTalk uses latent space inpainting for photorealistic lip-sync
 * GitHub: https://github.com/TMElyralab/MuseTalk
 * 
 * Features:
 * - Real-time lip-sync (30 FPS on GPU)
 * - Higher quality than Wav2Lip
 * - Better identity preservation
 * - Supports multiple languages
 */

export interface MuseTalkConfig {
  /** API endpoint or local server URL */
  endpoint: string;
  /** API key if using hosted service */
  apiKey?: string;
}

export interface LipSyncRequest {
  /** Source image/video URL (teacher face) */
  sourceUrl: string;
  /** Audio URL or base64 */
  audioUrl: string;
  /** Output format */
  format?: 'mp4' | 'webm' | 'gif';
  /** Video quality */
  quality?: 'low' | 'medium' | 'high';
  /** Enable face enhancement */
  enhanceFace?: boolean;
}

export interface LipSyncResponse {
  /** Job ID */
  id: string;
  /** Status */
  status: 'pending' | 'processing' | 'completed' | 'failed';
  /** Output video URL */
  videoUrl?: string;
  /** Processing progress (0-100) */
  progress?: number;
  /** Error message */
  error?: string;
  /** Processing time in seconds */
  processingTime?: number;
}

export interface RealTimeLipSyncOptions {
  /** WebSocket URL for streaming */
  wsUrl: string;
  /** On video frame received */
  onFrame: (frame: Blob) => void;
  /** On error */
  onError: (error: Error) => void;
}

export class MuseTalkClient {
  private endpoint: string;
  private apiKey?: string;

  constructor(config: MuseTalkConfig) {
    this.endpoint = config.endpoint;
    this.apiKey = config.apiKey;
  }

  /**
   * Generate lip-sync video from image + audio
   */
  async generateLipSync(request: LipSyncRequest): Promise<LipSyncResponse> {
    const response = await fetch(`${this.endpoint}/api/lipsync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
      },
      body: JSON.stringify({
        source_url: request.sourceUrl,
        audio_url: request.audioUrl,
        format: request.format || 'mp4',
        quality: request.quality || 'high',
        enhance_face: request.enhanceFace ?? true,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `MuseTalk API error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Get job status
   */
  async getStatus(jobId: string): Promise<LipSyncResponse> {
    const response = await fetch(`${this.endpoint}/api/lipsync/${jobId}`, {
      headers: this.apiKey ? { 'Authorization': `Bearer ${this.apiKey}` } : {},
    });

    if (!response.ok) {
      throw new Error(`Failed to get status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Poll until complete
   */
  async pollUntilComplete(
    jobId: string,
    onProgress?: (progress: number) => void,
    timeoutMs: number = 300000 // 5 minutes
  ): Promise<LipSyncResponse> {
    const startTime = Date.now();
    const pollInterval = 1000; // 1 second

    while (Date.now() - startTime < timeoutMs) {
      const status = await this.getStatus(jobId);
      
      onProgress?.(status.progress || 0);

      if (status.status === 'completed') {
        return status;
      }

      if (status.status === 'failed') {
        throw new Error(status.error || 'Lip-sync generation failed');
      }

      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }

    throw new Error('Lip-sync generation timeout');
  }

  /**
   * Start real-time lip-sync WebSocket connection
   */
  createRealTimeStream(options: RealTimeLipSyncOptions): WebSocket {
    const ws = new WebSocket(options.wsUrl);

    ws.onopen = () => {
      console.log('MuseTalk WebSocket connected');
    };

    ws.onmessage = async (event) => {
      if (event.data instanceof Blob) {
        options.onFrame(event.data);
      } else {
        const message = JSON.parse(event.data);
        if (message.type === 'error') {
          options.onError(new Error(message.error));
        }
      }
    };

    ws.onerror = (error) => {
      options.onError(new Error('WebSocket error'));
    };

    return ws;
  }

  /**
   * Send audio chunk for real-time processing
   */
  sendAudioChunk(ws: WebSocket, audioChunk: ArrayBuffer): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(audioChunk);
    }
  }

  /**
   * Stream text for real-time TTS + lip-sync
   */
  async streamText(
    ws: WebSocket,
    text: string,
    language: string = 'en'
  ): Promise<void> {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'text',
        text,
        language,
      }));
    }
  }
}

// Mock client for development
export class MockMuseTalkClient {
  async generateLipSync(request: LipSyncRequest): Promise<LipSyncResponse> {
    return {
      id: `musetalk_${Date.now()}`,
      status: 'processing',
      progress: 0,
    };
  }

  async getStatus(jobId: string): Promise<LipSyncResponse> {
    // Simulate progress
    const elapsed = Date.now() - parseInt(jobId.split('_')[1]);
    const progress = Math.min(100, Math.floor(elapsed / 100));
    
    return {
      id: jobId,
      status: progress >= 100 ? 'completed' : 'processing',
      progress,
      videoUrl: progress >= 100 
        ? 'https://example.com/output.mp4'
        : undefined,
      processingTime: Math.floor(elapsed / 1000),
    };
  }

  async pollUntilComplete(
    jobId: string,
    onProgress?: (progress: number) => void
  ): Promise<LipSyncResponse> {
    for (let progress = 0; progress <= 100; progress += 5) {
      onProgress?.(progress);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    return {
      id: jobId,
      status: 'completed',
      progress: 100,
      videoUrl: 'https://example.com/output.mp4',
      processingTime: 20,
    };
  }

  createRealTimeStream(options: RealTimeLipSyncOptions): WebSocket {
    // Return a mock WebSocket
    const mockWs = {
      send: () => {},
      close: () => {},
      readyState: WebSocket.OPEN,
    } as WebSocket;

    // Simulate incoming frames
    setInterval(() => {
      const mockFrame = new Blob(['mock-frame'], { type: 'image/jpeg' });
      options.onFrame(mockFrame);
    }, 33); // 30 FPS

    return mockWs;
  }

  sendAudioChunk(): void {}
  
  async streamText(): Promise<void> {}
}

// Factory
export function createMuseTalkClient(
  endpoint?: string,
  useMock: boolean = false
): MuseTalkClient | MockMuseTalkClient {
  if (useMock || !endpoint) {
    return new MockMuseTalkClient();
  }
  return new MuseTalkClient({ endpoint });
}

export default MuseTalkClient;
