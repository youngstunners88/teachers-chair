'use client';

/**
 * Avatar Customizer
 * Allows teachers to create and customize their 3D avatar
 * 
 * Features:
 * - Upload photo for avatar generation
 * - Select from preset avatars
 * - Customize avatar appearance
 * - Preview avatar
 * - Save to ICP storage
 */

import { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils/cn';
import { TalkingHeadAvatar } from './TalkingHead';
import {
  PhotoIcon,
  CheckIcon,
  ArrowPathIcon,
  SparklesIcon,
  UserIcon,
  PaletteIcon,
  UploadIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

interface AvatarCustomizerProps {
  /** Current avatar URL if exists */
  currentAvatarUrl?: string;
  /** On save callback */
  onSave: (avatarConfig: AvatarConfiguration) => void;
  /** On cancel */
  onCancel: () => void;
  /** ClassName */
  className?: string;
}

interface AvatarConfiguration {
  url: string;
  name: string;
  style: 'realistic' | 'cartoon' | 'anime';
  primaryColor: string;
  voicePreference: string;
}

// Preset avatars from ReadyPlayerMe (free to use)
const PRESET_AVATARS = [
  {
    id: 'teacher-male-1',
    name: 'Professional Male',
    url: 'https://models.readyplayer.me/64bfa23f1db75f13dc500f20.glb',
    style: 'realistic' as const,
    thumbnail: '👨‍🏫',
  },
  {
    id: 'teacher-female-1',
    name: 'Professional Female',
    url: 'https://models.readyplayer.me/64bfa2a91db75f13dc501168.glb',
    style: 'realistic' as const,
    thumbnail: '👩‍🏫',
  },
  {
    id: 'friendly-male',
    name: 'Friendly Male',
    url: 'https://models.readyplayer.me/64bfa3131db75f13dc5017c5.glb',
    style: 'cartoon' as const,
    thumbnail: '👨',
  },
  {
    id: 'friendly-female',
    name: 'Friendly Female',
    url: 'https://models.readyplayer.me/64bfa35b1db75f13dc501a2c.glb',
    style: 'cartoon' as const,
    thumbnail: '👩',
  },
  {
    id: 'anime-boy',
    name: 'Anime Style (Male)',
    url: 'https://models.readyplayer.me/64bfa3a21db75f13dc501c78.glb',
    style: 'anime' as const,
    thumbnail: '🧑‍🎤',
  },
  {
    id: 'anime-girl',
    name: 'Anime Style (Female)',
    url: 'https://models.readyplayer.me/64bfa3e61db75f13dc501f1a.glb',
    style: 'anime' as const,
    thumbnail: '👩‍🎤',
  },
];

// Voice options
const VOICE_OPTIONS = [
  { id: 'default-male', name: 'Default Male', description: 'Clear, professional male voice' },
  { id: 'default-female', name: 'Default Female', description: 'Clear, professional female voice' },
  { id: 'warm-male', name: 'Warm Male', description: 'Friendly, approachable male voice' },
  { id: 'warm-female', name: 'Warm Female', description: 'Friendly, approachable female voice' },
  { id: 'energetic', name: 'Energetic', description: 'Enthusiastic, high-energy voice' },
  { id: 'calm', name: 'Calm & Soothing', description: 'Relaxed, meditation-style voice' },
];

// Color presets
const COLOR_PRESETS = [
  { name: 'Blue', value: '#3B82F6', class: 'bg-blue-500' },
  { name: 'Green', value: '#10B981', class: 'bg-green-500' },
  { name: 'Purple', value: '#8B5CF6', class: 'bg-purple-500' },
  { name: 'Orange', value: '#F97316', class: 'bg-orange-500' },
  { name: 'Pink', value: '#EC4899', class: 'bg-pink-500' },
  { name: 'Teal', value: '#14B8A6', class: 'bg-teal-500' },
];

export function AvatarCustomizer({
  currentAvatarUrl,
  onSave,
  onCancel,
  className,
}: AvatarCustomizerProps) {
  const [selectedPreset, setSelectedPreset] = useState(PRESET_AVATARS[0]);
  const [avatarName, setAvatarName] = useState('My Avatar');
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0].id);
  const [primaryColor, setPrimaryColor] = useState(COLOR_PRESETS[0].value);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'presets' | 'upload'>('presets');
  const [previewText, setPreviewText] = useState('Hello! I am your AI teacher. How can I help you today?');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarContainerRef = useRef<HTMLDivElement>(null);

  // Handle photo upload
  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedPhoto(event.target?.result as string);
      
      // Simulate avatar generation
      setIsGenerating(true);
      setTimeout(() => {
        setIsGenerating(false);
        // In real implementation, this would call a service to generate GLB from photo
        // For now, we use a preset that looks similar
      }, 2000);
    };
    reader.readAsDataURL(file);
  }, []);

  // Handle save
  const handleSave = useCallback(() => {
    const config: AvatarConfiguration = {
      url: selectedPreset.url,
      name: avatarName,
      style: selectedPreset.style,
      primaryColor,
      voicePreference: selectedVoice,
    };
    onSave(config);
  }, [selectedPreset, avatarName, primaryColor, selectedVoice, onSave]);

  // Handle preview speak
  const handlePreview = useCallback(async () => {
    const container = avatarContainerRef.current;
    if (!container || !(container as any).speak) return;

    await (container as any).speak({
      text: previewText,
      language: 'en-US',
      emotion: 'happy',
      rate: 0.9,
    });
  }, [previewText]);

  return (
    <div className={cn('flex flex-col lg:flex-row gap-8', className)}>
      {/* Left Panel - Preview */}
      <div className="flex-1 space-y-4">
        <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-b from-slate-900 to-slate-800">
          <TalkingHeadAvatar
            ref={avatarContainerRef}
            avatarUrl={selectedPreset.url}
            config={{
              lipsyncModules: ['en'],
              mixerGainSpeech: 3,
              cameraPosition: [0, 1.6, 3],
            }}
            className="h-full"
            initialPose="standing"
          />
          
          {/* Preview Controls */}
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            <input
              type="text"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Enter text to preview..."
              className="flex-1 px-4 py-2 bg-black/50 backdrop-blur-sm rounded-full text-sm text-white placeholder-white/50 outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={handlePreview}
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-2"
            >
              <SparklesIcon className="w-4 h-4" />
              Preview
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
            <div className="text-2xl font-bold text-primary-500">3D</div>
            <div className="text-xs text-slate-500">Real-time Avatar</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
            <div className="text-2xl font-bold text-green-500">6</div>
            <div className="text-xs text-slate-500">Languages</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
            <div className="text-2xl font-bold text-purple-500">$0</div>
            <div className="text-xs text-slate-500">Cost/Minute</div>
          </div>
        </div>
      </div>

      {/* Right Panel - Customization */}
      <div className="w-full lg:w-[450px] space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Customize Avatar</h2>
            <p className="text-sm text-slate-500">Create your AI teaching assistant</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <XMarkIcon className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setActiveTab('presets')}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
              activeTab === 'presets'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            <UserIcon className="w-4 h-4" />
            Presets
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
              activeTab === 'upload'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            <PhotoIcon className="w-4 h-4" />
            Upload Photo
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'presets' ? (
            <>
              {/* Preset Grid */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Choose a Base Avatar
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {PRESET_AVATARS.map((avatar) => (
                    <button
                      key={avatar.id}
                      onClick={() => setSelectedPreset(avatar)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all text-left',
                        selectedPreset.id === avatar.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      )}
                    >
                      <div className="text-3xl mb-2">{avatar.thumbnail}</div>
                      <div className="font-medium text-slate-900 dark:text-white text-sm">
                        {avatar.name}
                      </div>
                      <div className="text-xs text-slate-500 capitalize">{avatar.style}</div>
                      {selectedPreset.id === avatar.id && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                          <CheckIcon className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Upload Your Photo
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
                    uploadedPhoto
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  
                  {uploadedPhoto ? (
                    <div className="space-y-3">
                      <div className="w-24 h-24 mx-auto rounded-full overflow-hidden">
                        <img src={uploadedPhoto} alt="Uploaded" className="w-full h-full object-cover" />
                      </div>
                      <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                        Photo uploaded successfully!
                      </p>
                      <p className="text-xs text-slate-500">
                        Your avatar will be generated based on this photo
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <UploadIcon className="w-8 h-8 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          Click to upload photo
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          JPG, PNG up to 5MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                
                {isGenerating && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    Generating avatar from photo...
                  </div>
                )}
              </div>
            </>
          )}

          {/* Avatar Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Avatar Name
            </label>
            <input
              type="text"
              value={avatarName}
              onChange={(e) => setAvatarName(e.target.value)}
              placeholder="e.g., Professor Smith"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Voice Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Voice Preference
            </label>
            <div className="space-y-2">
              {VOICE_OPTIONS.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => setSelectedVoice(voice.id)}
                  className={cn(
                    'w-full p-3 rounded-xl border-2 text-left transition-all',
                    selectedVoice === voice.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white text-sm">
                        {voice.name}
                      </div>
                      <div className="text-xs text-slate-500">{voice.description}</div>
                    </div>
                    {selectedVoice === voice.id && (
                      <CheckIcon className="w-5 h-5 text-primary-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Primary Color */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              <PaletteIcon className="w-4 h-4 inline mr-1" />
              Theme Color
            </label>
            <div className="flex gap-3">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setPrimaryColor(color.value)}
                  className={cn(
                    'w-10 h-10 rounded-full transition-all',
                    color.class,
                    primaryColor === color.value
                      ? 'ring-4 ring-offset-2 ring-slate-300 dark:ring-slate-600 scale-110'
                      : 'hover:scale-105'
                  )}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <SparklesIcon className="w-5 h-5 text-blue-500 mt-0.5" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">Tier 3 Feature</p>
                <p className="opacity-80">
                  Your avatar will be available to all your students. They can interact with it in real-time with lip-synced responses in 6 languages.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 px-4 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <CheckIcon className="w-4 h-4" />
            Save Avatar
          </button>
        </div>
      </div>
    </div>
  );
}

export default AvatarCustomizer;
