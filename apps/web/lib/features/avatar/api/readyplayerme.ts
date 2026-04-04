/**
 * ReadyPlayerMe Integration
 * Advanced avatar customization parameters
 * 
 * Docs: https://docs.readyplayer.me/ready-player-me/api-reference/avatars/morph-targets
 */

export interface RPMBodyType {
  /** Body type/shape */
  type: 'fullbody' | 'halfbody' | 'headonly';
  /** Height multiplier (0.8 - 1.2) */
  height?: number;
  /** Weight/body mass */
  weight?: 'slim' | 'regular' | 'heavy';
}

export interface RPMFaceFeatures {
  /** Face shape */
  shape?: 'round' | 'oval' | 'square' | 'heart' | 'diamond';
  /** Skin tone (hex color) */
  skinTone?: string;
  /** Skin aging (0-100) */
  aging?: number;
  /** Freckles intensity (0-100) */
  freckles?: number;
  /** Skin blemishes (0-100) */
  blemishes?: number;
  /** Face asymmetry (0-100) */
  asymmetry?: number;
}

export interface RPMHairStyle {
  /** Hair style ID */
  style: string;
  /** Hair color (hex) */
  color: string;
  /** Hair color highlight */
  highlight?: string;
  /** Facial hair style */
  facialHair?: string;
  /** Facial hair color */
  facialHairColor?: string;
  /** Eyebrow style */
  eyebrows?: string;
}

export interface RPMEyes {
  /** Eye color (hex) */
  color: string;
  /** Eye openness (0-100) */
  openness?: number;
  /** Eye spacing (0-100) */
  spacing?: number;
  /** Eye height (0-100) */
  height?: number;
  /** Eye bags (0-100) */
  bags?: number;
  /** Eye makeup */
  makeup?: 'none' | 'natural' | 'dramatic';
}

export interface RPMOutfit {
  /** Outfit style ID */
  outfit: string;
  /** Primary color */
  primaryColor?: string;
  /** Secondary color */
  secondaryColor?: string;
  /** Accessories */
  accessories?: string[];
  /** Glasses style */
  glasses?: string;
}

export interface RPMExpression {
  /** Base expression */
  mood: 'neutral' | 'happy' | 'serious' | 'surprised' | 'angry';
  /** Smile intensity (0-100) */
  smile?: number;
  /** Eye openness for expressions */
  eyeOpenness?: number;
}

export interface RPMAvatarConfig {
  /** Base avatar ID */
  baseId: string;
  /** Body configuration */
  body?: RPMBodyType;
  /** Face features */
  face?: RPMFaceFeatures;
  /** Hair configuration */
  hair?: RPMHairStyle;
  /** Eye configuration */
  eyes?: RPMEyes;
  /** Outfit */
  outfit?: RPMOutfit;
  /** Expression */
  expression?: RPMExpression;
  /** Pose for thumbnail */
  pose?: string;
  /** Camera angle */
  camera?: 'front' | 'side' | 'three-quarter';
}

// Predefined avatar bases
export const RPM_BASE_AVATARS = {
  // Professional Male
  'prof-male-1': {
    id: '64bfa23f1db75f13dc500f20',
    gender: 'male',
    defaultOutfit: 'business-formal',
  },
  // Professional Female  
  'prof-female-1': {
    id: '64bfa2a91db75f13dc501168',
    gender: 'female',
    defaultOutfit: 'business-formal',
  },
  // Casual Male
  'casual-male-1': {
    id: '64bfa3131db75f13dc5017c5',
    gender: 'male',
    defaultOutfit: 'casual-smart',
  },
  // Casual Female
  'casual-female-1': {
    id: '64bfa35b1db75f13dc501a2c',
    gender: 'female',
    defaultOutfit: 'casual-smart',
  },
  // Academic Male
  'academic-male': {
    id: '64c0a1b2d3e4f5g6h7i8j9k0',
    gender: 'male',
    defaultOutfit: 'academic',
  },
  // Academic Female
  'academic-female': {
    id: '64c0a1b2d3e4f5g6h7i8j9k1',
    gender: 'female',
    defaultOutfit: 'academic',
  },
} as const;

// Outfit styles for teachers
export const TEACHER_OUTFITS = [
  { id: 'business-formal', name: 'Business Formal', category: 'Professional' },
  { id: 'business-casual', name: 'Business Casual', category: 'Professional' },
  { id: 'academic', name: 'Academic', category: 'Academic' },
  { id: 'smart-casual', name: 'Smart Casual', category: 'Casual' },
  { id: 'traditional', name: 'Traditional', category: 'Cultural' },
  { id: 'lab-coat', name: 'Lab Coat', category: 'Science' },
] as const;

// Hair styles
export const HAIR_STYLES = {
  male: [
    { id: 'short-neat', name: 'Short & Neat' },
    { id: 'professional', name: 'Professional' },
    { id: 'modern', name: 'Modern Cut' },
    { id: 'academic', name: 'Academic' },
    { id: 'bald', name: 'Bald' },
  ],
  female: [
    { id: 'professional-bob', name: 'Professional Bob' },
    { id: 'long-straight', name: 'Long Straight' },
    { id: 'ponytail', name: 'Ponytail' },
    { id: 'bun', name: 'Bun' },
    { id: 'curly', name: 'Curly' },
  ],
} as const;

// Color palettes
export const SKIN_TONES = [
  { name: 'Fair', value: '#FFDFC4' },
  { name: 'Light', value: '#F0D5BE' },
  { name: 'Medium', value: '#E5B887' },
  { name: 'Olive', value: '#C68642' },
  { name: 'Brown', value: '#8D5524' },
  { name: 'Dark', value: '#4A2C2A' },
] as const;

export const HAIR_COLORS = [
  { name: 'Black', value: '#090806' },
  { name: 'Dark Brown', value: '#2C222B' },
  { name: 'Brown', value: '#4E433F' },
  { name: 'Light Brown', value: '#A56B46' },
  { name: 'Blonde', value: '#B7A69E' },
  { name: 'Red', value: '#B55239' },
  { name: 'Grey', value: '#969696' },
  { name: 'White', value: '#E6E6E6' },
] as const;

export const EYE_COLORS = [
  { name: 'Brown', value: '#634E34' },
  { name: 'Hazel', value: '#8E6918' },
  { name: 'Green', value: '#4D7A3A' },
  { name: 'Blue', value: '#3B6C9E' },
  { name: 'Grey', value: '#6D7B8D' },
] as const;

// Glasses styles
export const GLASSES_STYLES = [
  { id: 'none', name: 'None' },
  { id: 'round', name: 'Round' },
  { id: 'rectangle', name: 'Rectangle' },
  { id: 'cat-eye', name: 'Cat Eye' },
  { id: 'wayfarer', name: 'Wayfarer' },
] as const;

// Accessories
export const ACCESSORIES = [
  { id: 'watch', name: 'Watch' },
  { id: 'earrings', name: 'Earrings' },
  { id: 'necklace', name: 'Necklace' },
  { id: 'tie', name: 'Tie' },
  { id: 'scarf', name: 'Scarf' },
  { id: 'badge', name: 'Teacher Badge' },
  { id: 'lanyard', name: 'Lanyard' },
] as const;

/**
 * Build ReadyPlayerMe avatar URL with parameters
 */
export function buildRPMAvatarUrl(config: RPMAvatarConfig): string {
  const params = new URLSearchParams();

  // Body type
  if (config.body?.type) {
    params.set('bodyType', config.body.type);
  }

  // Morph targets for lip-sync (CRITICAL for TalkingHead)
  params.set('morphTargets', 'ARKit,Visemes,Oculus');

  // Texture quality
  params.set('textureQuality', 'high');

  // Expression/pose
  if (config.expression?.mood) {
    params.set('pose', config.expression.mood);
  }

  // Build URL
  const baseUrl = `https://models.readyplayer.me/${config.baseId}.glb`;
  const queryString = params.toString();
  
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Get avatar thumbnail URL
 */
export function getAvatarThumbnailUrl(
  baseId: string,
  options: {
    width?: number;
    height?: number;
    expression?: string;
    camera?: string;
  } = {}
): string {
  const { width = 512, height = 512, expression = 'neutral', camera = 'front' } = options;
  
  return `https://models.readyplayer.me/${baseId}.png?width=${width}&height=${height}&expression=${expression}&camera=${camera}`;
}

/**
 * Create avatar configuration from simple options
 */
export function createAvatarConfig(
  baseId: string,
  options: {
    gender: 'male' | 'female';
    outfit?: string;
    hairColor?: string;
    skinTone?: string;
    glasses?: string;
  }
): RPMAvatarConfig {
  return {
    baseId,
    body: {
      type: 'fullbody',
    },
    face: {
      skinTone: options.skinTone,
    },
    hair: {
      style: options.gender === 'male' ? 'short-neat' : 'professional-bob',
      color: options.hairColor || '#090806',
    },
    outfit: {
      outfit: options.outfit || 'business-casual',
    },
    expression: {
      mood: 'neutral',
      smile: 30,
    },
  };
}

/**
 * Generate random avatar configuration
 */
export function generateRandomAvatar(gender: 'male' | 'female'): RPMAvatarConfig {
  const baseId = gender === 'male' 
    ? RPM_BASE_AVATARS['prof-male-1'].id
    : RPM_BASE_AVATARS['prof-female-1'].id;

  const randomSkinTone = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  const randomHairColor = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
  const randomOutfit = TEACHER_OUTFITS[Math.floor(Math.random() * TEACHER_OUTFITS.length)];

  return {
    baseId,
    body: { type: 'fullbody' },
    face: {
      skinTone: randomSkinTone.value,
      aging: Math.floor(Math.random() * 30),
    },
    hair: {
      style: gender === 'male' 
        ? HAIR_STYLES.male[Math.floor(Math.random() * HAIR_STYLES.male.length)].id
        : HAIR_STYLES.female[Math.floor(Math.random() * HAIR_STYLES.female.length)].id,
      color: randomHairColor.value,
    },
    eyes: {
      color: EYE_COLORS[Math.floor(Math.random() * EYE_COLORS.length)].value,
    },
    outfit: {
      outfit: randomOutfit.id,
    },
    expression: {
      mood: 'neutral',
      smile: 20 + Math.floor(Math.random() * 40),
    },
  };
}

export default {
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
};
