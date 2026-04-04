'use client';

/**
 * MuseTalk Video Component
 * Photorealistic lip-sync video generation using MuseTalk
 * 
 * This provides higher quality than real-time 3D avatars,
 * perfect for pre-recorded lesson introductions.
 */

import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';
import { 
  createMuseTalkClient,
  LipSyncRequest,
  LipSyncResponse 
} from '@/lib/musetalk/client';
import {
  VideoCameraIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

interface MuseTalkVideoProps {
  /** Source image/photo of teacher */
  sourceImageUrl: string;
  /** MuseTalk API endpoint */
  apiEndpoint?: string;
  /** On video generated */
  onVideoGenerated?: (videoUrl: string) => void;
  /** ClassName */
  className?: string;
}

type GenerationState = 
  | 'idle' 
  | 'recording' 
  | 'generating' 
  | 'completed' 
  | 'error';

export function MuseTalkVideo({ 
  sourceImageUrl,
  apiEndpoint,
  onVideoGenerated,
  className 
}: MuseTalkVideoProps) {
  const [state, setState] = useState<GenerationState>('idle');
  const [script, setScript] = useState('');
  const [progress, setProgress] = useState(0);
  const [generatedVideo, setGeneratedVideo] = useState<LipSyncResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const client = useRef(createMuseTalkClient(apiEndpoint, !apiEndpoint));

  // Generate speech audio from script (using Web Speech API for demo)
  const generateAudio = useCallback(async (text: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      
      // For production, this would use a proper TTS service
      // that returns an audio URL
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Simulate audio generation
      setTimeout(() => {
        // In production: upload audio blob to storage and return URL
        resolve('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=');
      }, 1000);
    });
  }, []);

  // Generate video
  const handleGenerate = useCallback(async () => {
    if (!script.trim()) return;

    setState('generating');
    setProgress(0);
    setError(null);

    try {
      // Step 1: Generate audio from script
      setProgress(10);
      const audioUrl = await generateAudio(script);

      // Step 2: Request lip-sync video
      setProgress(20);
      const request: LipSyncRequest = {
        sourceUrl: sourceImageUrl,
        audioUrl,
        format: 'mp4',
        quality: 'high',
        enhanceFace: true,
      };

      const response = await client.current.generateLipSync(request);

      // Step 3: Poll for completion
      const result = await client.current.pollUntilComplete(
        response.id,
        (p) => setProgress(20 + Math.floor(p * 0.8)), // 20% to 100%
        300000
      );

      setGeneratedVideo(result);
      setState('completed');
      onVideoGenerated?.(result.videoUrl!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video generation failed');
      setState('error');
    }
  }, [script, sourceImageUrl, onVideoGenerated]);

  // Reset
  const handleRetry = useCallback(() => {
    setState('idle');
    setProgress(0);
    setError(null);
    setGeneratedVideo(null);
  }, []);

  // Play/pause video
  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
            <VideoCameraIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              AI Video Generation
            </h3>
            <p className="text-sm text-slate-500">
              Photorealistic lip-sync with MuseTalk
            </p>
          </div>
        </div>

        {/* Quality Badge */}
        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
          High Quality
        </span>
      </div>

      {/* Content based on state */}
      {state === 'idle' && (
        <div className="space-y-4">
          {/* Script Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Lesson Introduction Script
            </label>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Hello students! Today we'll learn about..."
              rows={4}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm resize-none outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-slate-500">
                {script.length} characters
              </span>
              <span className="text-xs text-slate-400">
                ~{Math.ceil(script.length / 15)} seconds estimated
              </span>
            </div>
          </div>

          {/* Source Image Preview */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-200">
              <img 
                src={sourceImageUrl} 
                alt="Source" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Source Photo
              </p>
              <p className="text-xs text-slate-500">
                Your face will be animated with lip-sync
              </p>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!script.trim()}
            className={cn(
              'w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2',
              script.trim()
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
            )}
          >
            <SparklesIcon className="w-5 h-5" />
            Generate Video
          </button>

          {/* Info */}
          <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <VideoCameraIcon className="w-4 h-4 text-blue-500 mt-0.5" />
            <p className="text-xs text-blue-700 dark:text-blue-300">
              This uses MuseTalk AI for photorealistic lip-sync. 
              Processing takes 20-60 seconds depending on video length.
            </p>
          </div>
        </div>
      )}

      {/* Generating State */}
      {state === 'generating' && (
        <div className="text-center py-8 space-y-6">
          {/* Progress Circle */}
          <div className="relative w-40 h-40 mx-auto">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-slate-200 dark:text-slate-700"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${progress * 2.83} 283`}
                className="text-purple-500 transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">
                {progress}%
              </span>
              <span className="text-xs text-slate-500">Complete</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-slate-900 dark:text-white">
              Generating Your Video
            </h4>
            <p className="text-sm text-slate-500">
              MuseTalk is creating a photorealistic lip-sync video...
            </p>
          </div>

          {/* Processing Pipeline */}
          <div className="max-w-sm mx-auto space-y-3">
            <PipelineStep label="Generating speech audio" progress={progress} threshold={20} />
            <PipelineStep label="Analyzing facial features" progress={progress} threshold={35} />
            <PipelineStep label="Synthesizing lip movements" progress={progress} threshold={60} />
            <PipelineStep label="Rendering final video" progress={progress} threshold={85} />
          </div>
        </div>
      )}

      {/* Completed State */}
      {state === 'completed' && generatedVideo?.videoUrl && (
        <div className="space-y-4">
          {/* Video Player */}
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
            <video
              ref={videoRef}
              src={generatedVideo.videoUrl}
              className="w-full h-full object-contain"
              onEnded={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
            
            {/* Play/Pause Overlay */}
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/40 transition-colors group"
            >
              {!isPlaying && (
                <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <PlayIcon className="w-8 h-8 text-slate-900 ml-1" />
                </div>
              )}
            </button>
          </div>

          {/* Video Info */}
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <div className="flex items-center gap-3">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-green-900 dark:text-green-300">
                  Video Generated Successfully
                </p>
                <p className="text-xs text-green-700 dark:text-green-400">
                  Processing time: {generatedVideo.processingTime}s
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Create Another
            </button>
            <a
              href={generatedVideo.videoUrl}
              download
              className="flex-1 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors text-center"
            >
              Download
            </a>
          </div>
        </div>
      )}

      {/* Error State */}
      {state === 'error' && (
        <div className="text-center py-8 space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <ExclamationCircleIcon className="w-10 h-10 text-red-500" />
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-slate-900 dark:text-white">
              Generation Failed
            </h4>
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          </div>

          <button
            onClick={handleRetry}
            className="px-6 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2 mx-auto"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

// Pipeline Step Component
function PipelineStep({ 
  label, 
  progress, 
  threshold 
}: { 
  label: string; 
  progress: number; 
  threshold: number;
}) {
  const isComplete = progress >= threshold;
  const isActive = progress >= threshold - 10 && progress < threshold;

  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        'w-2 h-2 rounded-full transition-colors',
        isComplete && 'bg-green-500',
        isActive && 'bg-purple-500 animate-pulse',
        !isComplete && !isActive && 'bg-slate-300 dark:bg-slate-600'
      )} />
      <span className={cn(
        'text-sm transition-colors',
        isComplete && 'text-green-600 dark:text-green-400',
        isActive && 'text-purple-600 dark:text-purple-400',
        !isComplete && !isActive && 'text-slate-400'
      )}>
        {label}
      </span>
    </div>
  );
}

export default MuseTalkVideo;
