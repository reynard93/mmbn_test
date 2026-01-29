/**
 * Audio Module Index
 * 
 * Exports audio managers and utilities.
 * Uses mock audio by default until real audio files are added.
 */

// Sound and music key constants
export { SOUNDS, MUSIC } from './sounds';
export type { SoundKey, MusicKey } from './sounds';

// Real audio managers (use when actual audio files are available)
import { SoundManager, soundManager } from './SoundManager';
import { MusicManager, musicManager } from './MusicManager';
export { SoundManager, soundManager };
export type { SoundConfig } from './SoundManager';
export { MusicManager, musicManager };
export type { MusicTrack } from './MusicManager';

// Mock audio managers (for development without audio files)
import {
  MockSoundManager,
  MockMusicManager,
  mockSoundManager,
  mockMusicManager,
  MOCK_SOUND_DURATIONS,
  MOCK_MUSIC_DURATIONS,
} from '../../assets/audio/mockAudio';
export {
  MockSoundManager,
  MockMusicManager,
  mockSoundManager,
  mockMusicManager,
  MOCK_SOUND_DURATIONS,
  MOCK_MUSIC_DURATIONS,
};

// Audio configuration (maps sound keys to files)
// Note: Uncomment when audio files are added
// export {
//   SOUND_CONFIGS,
//   MUSIC_FILES,
//   getAllSoundConfigs,
//   getSoundConfigsByCategory,
//   getEssentialSoundConfigs,
// } from '../../assets/audio/audioConfig';

// ============================================================================
// Active Audio Manager Selection
// ============================================================================

/**
 * Whether to use mock audio (true) or real audio (false)
 * Set to false when actual audio files have been added
 */
export const USE_MOCK_AUDIO = true;

/**
 * Get the active sound manager instance
 */
export function getActiveSoundManager(): MockSoundManager | SoundManager {
  return USE_MOCK_AUDIO ? mockSoundManager : soundManager;
}

/**
 * Get the active music manager instance
 */
export function getActiveMusicManager(): MockMusicManager | MusicManager {
  return USE_MOCK_AUDIO ? mockMusicManager : musicManager;
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Play a sound effect
 */
export async function playSound(
  key: string,
  options?: { volume?: number }
): Promise<void> {
  const manager = getActiveSoundManager();
  await manager.play(key, options);
}

/**
 * Play background music
 */
export async function playMusic(
  key: string,
  options?: { loop?: boolean; fadeIn?: number }
): Promise<void> {
  const manager = getActiveMusicManager();
  if (USE_MOCK_AUDIO) {
    await (manager as MockMusicManager).play(key, options);
  } else {
    await (manager as MusicManager).play(key, options?.fadeIn);
  }
}

/**
 * Stop current music
 */
export async function stopMusic(fadeOut?: number): Promise<void> {
  const manager = getActiveMusicManager();
  await manager.stop(fadeOut);
}

/**
 * Set sound effects volume (0-1)
 */
export function setSoundVolume(volume: number): void {
  getActiveSoundManager().setVolume(volume);
}

/**
 * Set music volume (0-1)
 */
export function setMusicVolume(volume: number): void {
  getActiveMusicManager().setVolume(volume);
}

/**
 * Mute/unmute all audio
 */
export function setMuted(muted: boolean): void {
  getActiveSoundManager().setMuted(muted);
  getActiveMusicManager().setMuted(muted);
}

/**
 * Initialize audio system
 */
export async function initializeAudio(): Promise<void> {
  const soundMgr = getActiveSoundManager();
  const musicMgr = getActiveMusicManager();

  await soundMgr.initialize();
  await musicMgr.initialize();

  console.log(`[Audio] Initialized (mock mode: ${USE_MOCK_AUDIO})`);
}
