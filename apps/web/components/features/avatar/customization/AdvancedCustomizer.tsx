'use client';

/**
 * Advanced Avatar Customizer
 * Full ReadyPlayerMe integration with extensive customization options
 * 
 * Features:
 * - Body type selection
 * - Face feature customization
 * - Hair styles and colors
 * - Eye colors and shapes
 * - Professional outfits
 * - Accessories
 * - Real-time preview
 */

import { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';
import { TalkingHeadAvatar } from './TalkingHead';
import { PhotoToAvatar } from './PhotoToAvatar';
import {
  buildRPMAvatarUrl,
  getAvatarThumbnailUrl,
  createAvatarConfig,
  generateRandomAvatar,
  RPM_BASE_AVATARS,
  TEACHER_OUTFITS,
  HAIR_STYLES,
  SKIN_TONES,
  HAIR_COLORS,
  EYE_COLORS,
  GLASSES_STYLES,
  ACCESSORIES,
  RPMAvatarConfig,
} from '@/lib/avatar/readyplayerme';
import {
  UserIcon,
  SwatchIcon,
  EyeIcon,
  SparklesIcon,
  ArrowPathIcon,
  CameraIcon,
  CheckIcon,
  ChevronLeftIcon,
} from '@heroicons/react/24/outline';

interface AdvancedAvatarCustomizerProps {
  /** Initial config if editing */
  initialConfig?: RPMAvatarConfig;
  /** On save */
  onSave: (config: RPMAvatarConfig) => void;
  /** On cancel */
  onCancel: () => void;
  /** ClassName */
  className?: string;
}

type CustomizerTab = 'base' | 'face' | 'hair' | 'outfit' | 'photo';

export function AdvancedAvatarCustomizer({
  initialConfig,
  onSave,
  onCancel,
  className,
}: AdvancedAvatarCustomizerProps) {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('base');
  const [config, setConfig] = useState<RPMAvatarConfig>(() => 
    initialConfig || generateRandomAvatar('male')
  );
  const [avatarUrl, setAvatarUrl] = useState('');
  const [previewText, setPreviewText] = useState('Hello! I am your AI teacher.');
  const [avatarName, setAvatarName] = useState('My Avatar');
  const [selectedGender, setSelectedGender] = useState<'male' | 'female'>('male');

  // Update avatar URL when config changes
  useEffect(() => {
    const url = buildRPMAvatarUrl(config);
    setAvatarUrl(url);
  }, [config]);

  // Update config helper
  const updateConfig = useCallback((updates: Partial<RPMAvatarConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);

  // Handle gender change
  const handleGenderChange = useCallback((gender: 'male' | 'female') => {
    setSelectedGender(gender);
    const baseId = gender === 'male' 
      ? RPM_BASE_AVATARS['prof-male-1'].id
      : RPM_BASE_AVATARS['prof-female-1'].id;
    updateConfig({ baseId });
  }, [updateConfig]);

  // Handle randomize
  const handleRandomize = useCallback(() => {
    const newConfig = generateRandomAvatar(selectedGender);
    setConfig(newConfig);
  }, [selectedGender]);

  // Handle photo-generated avatar
  const handlePhotoAvatar = useCallback((avatar: any) => {
    // In production, this would update the config with the generated avatar URL
    updateConfig({ baseId: avatar.modelUrl?.split('/').pop()?.replace('.glb', '') || config.baseId });
    setActiveTab('base');
  }, [config.baseId, updateConfig]);

  // Handle save
  const handleSave = useCallback(() => {
    onSave({ ...config, name: avatarName } as RPMAvatarConfig);
  }, [config, avatarName, onSave]);

  // Tab configuration
  const tabs: { id: CustomizerTab; name: string; icon: React.ReactNode }[] = [
    { id: 'base', name: 'Base', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'face', name: 'Face', icon: <SwatchIcon className="w-4 h-4" /> },
    { id: 'hair', name: 'Hair', icon: <SparklesIcon className="w-4 h-4" /> },
    { id: 'outfit', name: 'Outfit', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'photo', name: 'Photo', icon: <CameraIcon className="w-4 h-4" /> },
  ];

  return (
    <div className={cn('flex flex-col lg:flex-row gap-6', className)}>
      {/* Left Panel - Preview */}
      <div className="flex-1 space-y-4">
        {/* Avatar Preview */}
        <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-b from-slate-900 to-slate-800">
          {avatarUrl && (
            <TalkingHeadAvatar
              avatarUrl={avatarUrl}
              config={{
                lipsyncModules: ['en'],
                mixerGainSpeech: 3,
                cameraPosition: [0, 1.6, 3],
              }}
              className="h-full"
              initialPose="standing"
            />
          )}

          {/* Preview Controls */}
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            <input
              type="text"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Enter preview text..."
              className="flex-1 px-4 py-2 bg-black/50 backdrop-blur-sm rounded-full text-sm text-white placeholder-white/50 outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Randomize Button */}
          <button
            onClick={handleRandomize}
            className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm hover:bg-black/70 rounded-lg transition-colors"
            title="Randomize avatar"
          >
            <ArrowPathIcon className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Avatar Name */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Avatar Name
          </label>
          <input
            type="text"
            value={avatarName}
            onChange={(e) => setAvatarName(e.target.value)}
            placeholder="e.g., Professor Smith"
            className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Right Panel - Customization */}
      <div className="w-full lg:w-[450px] space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5 text-slate-500" />
          </button>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Customize Avatar
          </h2>
          <div className="w-9" /> {/* Spacer */}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-4 min-h-[400px]">
          {activeTab === 'base' && (
            <BaseTab
              gender={selectedGender}
              onGenderChange={handleGenderChange}
              baseId={config.baseId}
              onBaseChange={(id) => updateConfig({ baseId: id })}
            />
          )}

          {activeTab === 'face' && (
            <FaceTab
              skinTone={config.face?.skinTone}
              onSkinToneChange={(tone) => 
                updateConfig({ face: { ...config.face, skinTone: tone } })
              }
              eyeColor={config.eyes?.color}
              onEyeColorChange={(color) =>
                updateConfig({ eyes: { ...config.eyes, color } })
              }
            />
          )}

          {activeTab === 'hair' && (
            <HairTab
              gender={selectedGender}
              hairStyle={config.hair?.style}
              onHairStyleChange={(style) =>
                updateConfig({ hair: { ...config.hair, style } })
              }
              hairColor={config.hair?.color}
              onHairColorChange={(color) =>
                updateConfig({ hair: { ...config.hair, color } })
              }
            />
          )}

          {activeTab === 'outfit' && (
            <OutfitTab
              outfit={config.outfit?.outfit}
              onOutfitChange={(outfit) =>
                updateConfig({ outfit: { ...config.outfit, outfit } })
              }
              accessories={config.outfit?.accessories || []}
              onAccessoriesChange={(acc) =>
                updateConfig({ outfit: { ...config.outfit, accessories: acc } })
              }
            />
          )}

          {activeTab === 'photo' && (
            <PhotoToAvatar
              onAvatarGenerated={handlePhotoAvatar}
              onCancel={() => setActiveTab('base')}
            />
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            <CheckIcon className="w-5 h-5" />
            Save Avatar
          </button>
        </div>
      </div>
    </div>
  );
}

// Base Tab Component
function BaseTab({
  gender,
  onGenderChange,
  baseId,
  onBaseChange,
}: {
  gender: 'male' | 'female';
  onGenderChange: (g: 'male' | 'female') => void;
  baseId: string;
  onBaseChange: (id: string) => void;
}) {
  const bases = Object.entries(RPM_BASE_AVATARS).filter(([_, info]) => info.gender === gender);

  return (
    <div className="space-y-6">
      {/* Gender Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Gender
        </label>
        <div className="flex gap-3">
          {(['male', 'female'] as const).map((g) => (
            <button
              key={g}
              onClick={() => onGenderChange(g)}
              className={cn(
                'flex-1 py-3 px-4 rounded-xl border-2 font-medium capitalize transition-all',
                gender === g
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              )}
            >
              {g === 'male' ? '👨 Male' : '👩 Female'}
            </button>
          ))}
        </div>
      </div>

      {/* Base Avatar Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Base Style
        </label>
        <div className="space-y-2">
          {bases.map(([key, info]) => (
            <button
              key={key}
              onClick={() => onBaseChange(info.id)}
              className={cn(
                'w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4',
                baseId === info.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <img
                src={getAvatarThumbnailUrl(info.id, { width: 64, height: 64 })}
                alt={key}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div>
                <p className="font-medium text-slate-900 dark:text-white capitalize">
                  {key.replace(/-/g, ' ')}
                </p>
                <p className="text-xs text-slate-500 capitalize">{info.defaultOutfit}</p>
              </div>
              {baseId === info.id && (
                <CheckIcon className="w-5 h-5 text-primary-500 ml-auto" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Face Tab Component
function FaceTab({
  skinTone,
  onSkinToneChange,
  eyeColor,
  onEyeColorChange,
}: {
  skinTone?: string;
  onSkinToneChange: (tone: string) => void;
  eyeColor?: string;
  onEyeColorChange: (color: string) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Skin Tone */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Skin Tone
        </label>
        <div className="grid grid-cols-3 gap-3">
          {SKIN_TONES.map((tone) => (
            <button
              key={tone.value}
              onClick={() => onSkinToneChange(tone.value)}
              className={cn(
                'p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                skinTone === tone.value
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <div
                className="w-10 h-10 rounded-full border-2 border-slate-300"
                style={{ backgroundColor: tone.value }}
              />
              <span className="text-xs text-slate-600 dark:text-slate-400">{tone.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Eye Color */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Eye Color
        </label>
        <div className="grid grid-cols-5 gap-2">
          {EYE_COLORS.map((color) => (
            <button
              key={color.value}
              onClick={() => onEyeColorChange(color.value)}
              className={cn(
                'p-2 rounded-xl border-2 transition-all flex flex-col items-center gap-1',
                eyeColor === color.value
                  ? 'border-primary-500'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <div
                className="w-8 h-8 rounded-full"
                style={{ backgroundColor: color.value }}
              />
              <span className="text-[10px] text-slate-600 dark:text-slate-400">{color.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Hair Tab Component
function HairTab({
  gender,
  hairStyle,
  onHairStyleChange,
  hairColor,
  onHairColorChange,
}: {
  gender: 'male' | 'female';
  hairStyle?: string;
  onHairStyleChange: (style: string) => void;
  hairColor?: string;
  onHairColorChange: (color: string) => void;
}) {
  const styles = HAIR_STYLES[gender];

  return (
    <div className="space-y-6">
      {/* Hair Style */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Hair Style
        </label>
        <div className="grid grid-cols-2 gap-2">
          {styles.map((style) => (
            <button
              key={style.id}
              onClick={() => onHairStyleChange(style.id)}
              className={cn(
                'p-3 rounded-xl border-2 text-left transition-all',
                hairStyle === style.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <span className="text-sm text-slate-900 dark:text-white">{style.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Hair Color */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Hair Color
        </label>
        <div className="grid grid-cols-4 gap-2">
          {HAIR_COLORS.map((color) => (
            <button
              key={color.value}
              onClick={() => onHairColorChange(color.value)}
              className={cn(
                'p-2 rounded-xl border-2 transition-all flex flex-col items-center gap-1',
                hairColor === color.value
                  ? 'border-primary-500'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <div
                className="w-10 h-10 rounded-full"
                style={{ backgroundColor: color.value }}
              />
              <span className="text-[10px] text-slate-600 dark:text-slate-400">{color.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Outfit Tab Component
function OutfitTab({
  outfit,
  onOutfitChange,
  accessories,
  onAccessoriesChange,
}: {
  outfit?: string;
  onOutfitChange: (outfit: string) => void;
  accessories: string[];
  onAccessoriesChange: (acc: string[]) => void;
}) {
  const toggleAccessory = (id: string) => {
    if (accessories.includes(id)) {
      onAccessoriesChange(accessories.filter((a) => a !== id));
    } else {
      onAccessoriesChange([...accessories, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Outfit */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Professional Outfit
        </label>
        <div className="space-y-2">
          {TEACHER_OUTFITS.map((outfitOption) => (
            <button
              key={outfitOption.id}
              onClick={() => onOutfitChange(outfitOption.id)}
              className={cn(
                'w-full p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between',
                outfit === outfitOption.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              <div>
                <span className="text-sm text-slate-900 dark:text-white">{outfitOption.name}</span>
                <span className="text-xs text-slate-500 ml-2">({outfitOption.category})</span>
              </div>
              {outfit === outfitOption.id && <CheckIcon className="w-5 h-5 text-primary-500" />}
            </button>
          ))}
        </div>
      </div>

      {/* Accessories */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Accessories
        </label>
        <div className="flex flex-wrap gap-2">
          {ACCESSORIES.map((acc) => (
            <button
              key={acc.id}
              onClick={() => toggleAccessory(acc.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm border transition-all',
                accessories.includes(acc.id)
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              )}
            >
              {acc.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdvancedAvatarCustomizer;
