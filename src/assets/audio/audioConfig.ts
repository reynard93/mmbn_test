/**
 * Audio Configuration for MMBN Game
 * 
 * This file defines all sound effects and music tracks for the game.
 * Audio files should be placed in the corresponding directories:
 * - src/assets/audio/sfx/ - Sound effects
 * - src/assets/audio/music/ - Background music
 * 
 * Supported formats: mp3, wav, m4a (via expo-av)
 * 
 * To add audio files:
 * 1. Place the file in the appropriate directory
 * 2. Uncomment the require() statement below
 * 3. The game will automatically use real audio instead of mock
 * 
 * NOTE: This file will cause build errors if audio files are missing.
 * Keep require() statements commented until files are added.
 */

import { SoundConfig } from '../../game/audio/SoundManager';
import { SOUNDS, MUSIC } from '../../game/audio/sounds';

// ============================================================================
// Sound Effect Configuration (Template)
// ============================================================================

/**
 * Sound effect file configurations
 * 
 * Pool sizes:
 * - 1: UI sounds, victory/defeat
 * - 3: Common battle sounds (can overlap)
 * - 5: Very frequent sounds (buster shots)
 * 
 * Uncomment require() statements when audio files are added.
 */
export interface SoundFileConfig {
  /** Path relative to sfx/ directory */
  path: string;
  /** Playback volume 0-1 */
  volume: number;
  /** Number of pooled instances for overlapping playback */
  poolSize: number;
}

export const SOUND_FILE_CONFIGS: Record<string, SoundFileConfig> = {
  // === BATTLE SOUNDS ===
  [SOUNDS.BUSTER_SHOT]: { path: 'buster_shot.mp3', volume: 0.7, poolSize: 5 },
  [SOUNDS.CHARGE_SHOT]: { path: 'charge_shot.mp3', volume: 0.8, poolSize: 2 },
  [SOUNDS.CHARGING]: { path: 'charging.mp3', volume: 0.5, poolSize: 1 },
  [SOUNDS.HIT]: { path: 'hit.mp3', volume: 0.8, poolSize: 4 },
  [SOUNDS.DAMAGE]: { path: 'damage.mp3', volume: 0.8, poolSize: 3 },
  [SOUNDS.ENEMY_DELETED]: { path: 'enemy_deleted.mp3', volume: 0.9, poolSize: 3 },

  // === CHIP SOUNDS ===
  [SOUNDS.CHIP_SELECT]: { path: 'chip_select.mp3', volume: 0.6, poolSize: 1 },
  [SOUNDS.CHIP_USE]: { path: 'chip_use.mp3', volume: 0.7, poolSize: 2 },
  [SOUNDS.SWORD_SLASH]: { path: 'sword_slash.mp3', volume: 0.8, poolSize: 3 },
  [SOUNDS.CANNON_FIRE]: { path: 'cannon_fire.mp3', volume: 0.8, poolSize: 3 },
  [SOUNDS.BOMB_EXPLODE]: { path: 'bomb_explode.mp3', volume: 0.9, poolSize: 3 },
  [SOUNDS.RECOVERY]: { path: 'recovery.mp3', volume: 0.7, poolSize: 2 },

  // === UI SOUNDS ===
  [SOUNDS.MENU_SELECT]: { path: 'menu_select.mp3', volume: 0.6, poolSize: 1 },
  [SOUNDS.MENU_CANCEL]: { path: 'menu_cancel.mp3', volume: 0.6, poolSize: 1 },
  [SOUNDS.MENU_CURSOR]: { path: 'menu_cursor.mp3', volume: 0.4, poolSize: 2 },

  // === BATTLE EVENTS ===
  [SOUNDS.BATTLE_START]: { path: 'battle_start.mp3', volume: 0.8, poolSize: 1 },
  [SOUNDS.VICTORY]: { path: 'victory.mp3', volume: 0.9, poolSize: 1 },
  [SOUNDS.DEFEAT]: { path: 'defeat.mp3', volume: 0.9, poolSize: 1 },

  // === MOVEMENT ===
  [SOUNDS.STEP]: { path: 'step.mp3', volume: 0.3, poolSize: 3 },
  [SOUNDS.PANEL_CRACK]: { path: 'panel_crack.mp3', volume: 0.7, poolSize: 2 },
};

// ============================================================================
// Music Configuration (Template)
// ============================================================================

export interface MusicFileConfig {
  /** Path relative to music/ directory */
  path: string;
  /** Playback volume 0-1 */
  volume: number;
}

export const MUSIC_FILE_CONFIGS: Record<string, MusicFileConfig> = {
  [MUSIC.TITLE]: { path: 'title.mp3', volume: 0.8 },
  [MUSIC.OVERWORLD]: { path: 'overworld.mp3', volume: 0.6 },
  [MUSIC.BATTLE]: { path: 'battle.mp3', volume: 0.7 },
  [MUSIC.BOSS_BATTLE]: { path: 'boss_battle.mp3', volume: 0.8 },
  [MUSIC.VICTORY_FANFARE]: { path: 'victory_fanfare.mp3', volume: 0.8 },
  [MUSIC.DEFEAT]: { path: 'defeat.mp3', volume: 0.7 },
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get all sound file configs as an array
 */
export function getAllSoundFileConfigs(): Array<{ key: string } & SoundFileConfig> {
  return Object.entries(SOUND_FILE_CONFIGS).map(([key, config]) => ({
    key,
    ...config,
  }));
}

/**
 * Get sound file configs for a specific category
 */
export function getSoundFileConfigsByCategory(
  category: 'battle' | 'chip' | 'ui' | 'event' | 'movement'
): Array<{ key: string } & SoundFileConfig> {
  const categoryKeys: Record<string, string[]> = {
    battle: [
      SOUNDS.BUSTER_SHOT,
      SOUNDS.CHARGE_SHOT,
      SOUNDS.CHARGING,
      SOUNDS.HIT,
      SOUNDS.DAMAGE,
      SOUNDS.ENEMY_DELETED,
    ],
    chip: [
      SOUNDS.CHIP_SELECT,
      SOUNDS.CHIP_USE,
      SOUNDS.SWORD_SLASH,
      SOUNDS.CANNON_FIRE,
      SOUNDS.BOMB_EXPLODE,
      SOUNDS.RECOVERY,
    ],
    ui: [SOUNDS.MENU_SELECT, SOUNDS.MENU_CANCEL, SOUNDS.MENU_CURSOR],
    event: [SOUNDS.BATTLE_START, SOUNDS.VICTORY, SOUNDS.DEFEAT],
    movement: [SOUNDS.STEP, SOUNDS.PANEL_CRACK],
  };

  const keys = categoryKeys[category] || [];
  return keys
    .filter((key) => key in SOUND_FILE_CONFIGS)
    .map((key) => {
      const config = SOUND_FILE_CONFIGS[key]!;
      return { key, ...config };
    });
}

/**
 * Get essential sound configs for initial load (UI + battle basics)
 */
export function getEssentialSoundFileConfigs(): Array<{ key: string } & SoundFileConfig> {
  const essentialKeys = [
    SOUNDS.MENU_SELECT,
    SOUNDS.MENU_CURSOR,
    SOUNDS.BUSTER_SHOT,
    SOUNDS.HIT,
    SOUNDS.DAMAGE,
  ];

  return essentialKeys
    .filter((key) => key in SOUND_FILE_CONFIGS)
    .map((key) => {
      const config = SOUND_FILE_CONFIGS[key]!;
      return { key, ...config };
    });
}

/**
 * Get all music file configs
 */
export function getAllMusicFileConfigs(): Array<{ key: string } & MusicFileConfig> {
  return Object.entries(MUSIC_FILE_CONFIGS).map(([key, config]) => ({
    key,
    ...config,
  }));
}
