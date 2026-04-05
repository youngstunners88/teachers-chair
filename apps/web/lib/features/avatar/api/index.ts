/**
 * Avatar API Clients
 * 
 * Unified interface for avatar generation services.
 * Each client wraps a third-party API with consistent error handling.
 */

export { avaturnAPI, type AvaturnConfig, type AvaturnResponse } from './avaturn';
export { musetalkAPI, type MuseTalkConfig, type MuseTalkResponse } from './musetalk';
export { readyplayermeAPI, type ReadyPlayerMeConfig, type ReadyPlayerMeResponse } from './readyplayerme';
