'use client';

/**
 * Photo-to-Avatar Component
 * Upload photo and generate 3D avatar using Avaturn or local models
 * 
 * Features:
 * - Photo upload with preview
 * - Progress tracking
 * - Avatar generation status
 * - Real-time preview
 */

import { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils/cn';
import { 
  createAvaturnClient, 
  PhotoToAvatarRequest,
  AvatarGenerationResponse 
} from '@/lib/avaturn/client';
import {
  CameraIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  XMarkIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';

interface PhotoToAvatarProps {
  /** API key for Avaturn (optional - uses mock if not provided) */
  apiKey?: string;
  /** On avatar generated callback */
  onAvatarGenerated: (avatar: AvatarGenerationResponse) => void;
  /** On cancel */
  onCancel: () => void;
  /** ClassName */
  className?: string;
}

type GenerationStep = 
  | 'upload' 
  | 'processing' 
  | 'completed' 
  | 'error';

export function PhotoToAvatar({ 
  apiKey, 
  onAvatarGenerated, 
  onCancel,
  className 
}: PhotoToAvatarProps) {
  const [step, setStep] = useState<GenerationStep>('upload');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [generatedAvatar, setGeneratedAvatar] = useState<AvatarGenerationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gender, setGender] = useState<'male' | 'female' | 'neutral'>('neutral');
  const [style, setStyle] = useState<'realistic' | 'stylized' | 'cartoon'>('realistic');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const client = useRef(createAvaturnClient(apiKey, !apiKey));

  // Handle photo selection
  const handlePhotoSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedPhoto(event.target?.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  // Start avatar generation
  const handleGenerate = useCallback(async () => {
    if (!selectedPhoto) return;

    setStep('processing');
    setProgress(0);
    setError(null);

    try {
      // Start generation
      const request: PhotoToAvatarRequest = {
        photo: selectedPhoto,
        gender,
        style,
      };

      const response = await client.current.generateAvatar(request);
      
      // Poll for completion
      const result = await client.current.pollUntilComplete(
        response.id,
        (p) => setProgress(p),
        120000 // 2 minute timeout
      );

      setGeneratedAvatar(result);
      setStep('completed');
      onAvatarGenerated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
      setStep('error');
    }
  }, [selectedPhoto, gender, style, onAvatarGenerated]);

  // Reset and try again
  const handleRetry = useCallback(() => {
    setStep('upload');
    setSelectedPhoto(null);
    setProgress(0);
    setError(null);
    setGeneratedAvatar(null);
  }, []);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Photo to Avatar
          </h3>
          <p className="text-sm text-slate-500">
            Upload a photo to generate your 3D avatar
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <XMarkIcon className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      {/* Step: Upload */}
      {step === 'upload' && (
        <div className="space-y-4">
          {/* Photo Upload Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
              selectedPhoto
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />

            {selectedPhoto ? (
              <div className="space-y-3">
                <div className="relative w-40 h-40 mx-auto">
                  <img
                    src={selectedPhoto}
                    alt="Selected"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPhoto(null);
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Photo selected!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <CameraIcon className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">
                    Click to upload photo
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    JPG, PNG up to 10MB. Front-facing photo works best.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Options */}
          {selectedPhoto && (
            <div className="space-y-4 animate-fade-in">
              {/* Gender Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Gender (optional)
                </label>
                <div className="flex gap-2">
                  {(['neutral', 'male', 'female'] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={cn(
                        'px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
                        gender === g
                          ? 'bg-primary-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Avatar Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['realistic', 'stylized', 'cartoon'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStyle(s)}
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
                        style === s
                          ? 'bg-primary-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2"
              >
                <PhotoIcon className="w-5 h-5" />
                Generate Avatar
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step: Processing */}
      {step === 'processing' && (
        <div className="text-center py-12 space-y-6">
          {/* Progress Animation */}
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200 dark:text-slate-700"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${progress * 2.83} 283`}
                className="text-primary-500 transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {progress}%
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-slate-900 dark:text-white">
              Generating Your Avatar
            </h4>
            <p className="text-sm text-slate-500">
              This may take 30-60 seconds...
            </p>
          </div>

          {/* Processing Steps */}
          <div className="max-w-xs mx-auto space-y-2">
            <ProcessingStep 
              label="Analyzing photo" 
              completed={progress > 20} 
              active={progress <= 20}
            />
            <ProcessingStep 
              label="Generating 3D model" 
              completed={progress > 50} 
              active={progress > 20 && progress <= 50}
            />
            <ProcessingStep 
              label="Adding lip-sync blendshapes" 
              completed={progress > 80} 
              active={progress > 50 && progress <= 80}
            />
            <ProcessingStep 
              label="Finalizing" 
              completed={progress >= 100} 
              active={progress > 80 && progress < 100}
            />
          </div>
        </div>
      )}

      {/* Step: Completed */}
      {step === 'completed' && generatedAvatar && (
        <div className="text-center py-8 space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircleIcon className="w-10 h-10 text-green-500" />
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-slate-900 dark:text-white">
              Avatar Generated!
            </h4>
            <p className="text-sm text-slate-500">
              Your 3D avatar is ready to use
            </p>
          </div>

          {generatedAvatar.thumbnailUrl && (
            <div className="w-48 h-48 mx-auto rounded-xl overflow-hidden">
              <img
                src={generatedAvatar.thumbnailUrl}
                alt="Generated Avatar"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Generate Another
            </button>
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors"
            >
              Use This Avatar
            </button>
          </div>
        </div>
      )}

      {/* Step: Error */}
      {step === 'error' && (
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

          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <ArrowPathIcon className="w-4 h-4" />
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Processing Step Component
function ProcessingStep({ 
  label, 
  completed, 
  active 
}: { 
  label: string; 
  completed: boolean; 
  active: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        'w-2 h-2 rounded-full',
        completed && 'bg-green-500',
        active && 'bg-primary-500 animate-pulse',
        !completed && !active && 'bg-slate-300 dark:bg-slate-600'
      )} />
      <span className={cn(
        'text-sm',
        completed && 'text-green-600 dark:text-green-400',
        active && 'text-primary-600 dark:text-primary-400',
        !completed && !active && 'text-slate-400'
      )}>
        {label}
      </span>
      {completed && (
        <CheckCircleIcon className="w-4 h-4 text-green-500 ml-auto" />
      )}
    </div>
  );
}

export default PhotoToAvatar;
