/**
 * Mock Audio System
 * 
 * Provides placeholder audio functionality until real audio files are added.
 * This prevents crashes from missing audio files during development.
 * 
 * When real audio files are available:
 * 1. Add mp3/wav files to sfx/ and music/ directories
 * 2. Update audioConfig.ts with actual require() paths
 * 3. Replace MockSoundManager with real SoundManager in game
 */

import { SOUNDS, MUSIC, SoundKey, MusicKey } from '../../game/audio/sounds';

// ============================================================================
// Mock Sound Config (no actual files needed)
// ============================================================================

export interface MockSoundConfig {
  key: string;
  duration: number; // Simulated duration in ms
  volume: number;
}

/**
 * Simulated sound durations (in milliseconds)
 */
export const MOCK_SOUND_DURATIONS: Record<string, number> = {
  // Battle sounds
  [SOUNDS.BUSTER_SHOT]: 150,
  [SOUNDS.CHARGE_SHOT]: 300,
  [SOUNDS.CHARGING]: 2000,
  [SOUNDS.HIT]: 100,
  [SOUNDS.DAMAGE]: 200,
  [SOUNDS.ENEMY_DELETED]: 500,

  // Chip sounds
  [SOUNDS.CHIP_SELECT]: 100,
  [SOUNDS.CHIP_USE]: 200,
  [SOUNDS.SWORD_SLASH]: 250,
  [SOUNDS.CANNON_FIRE]: 300,
  [SOUNDS.BOMB_EXPLODE]: 400,
  [SOUNDS.RECOVERY]: 600,

  // UI sounds
  [SOUNDS.MENU_SELECT]: 100,
  [SOUNDS.MENU_CANCEL]: 150,
  [SOUNDS.MENU_CURSOR]: 50,

  // Battle events
  [SOUNDS.BATTLE_START]: 1000,
  [SOUNDS.VICTORY]: 2000,
  [SOUNDS.DEFEAT]: 2000,

  // Movement
  [SOUNDS.STEP]: 100,
  [SOUNDS.PANEL_CRACK]: 300,
};

/**
 * Simulated music track durations (in milliseconds)
 */
export const MOCK_MUSIC_DURATIONS: Record<string, number> = {
  [MUSIC.TITLE]: 60000, // 1 minute loop
  [MUSIC.OVERWORLD]: 120000, // 2 minute loop
  [MUSIC.BATTLE]: 90000, // 1.5 minute loop
  [MUSIC.BOSS_BATTLE]: 120000,
  [MUSIC.VICTORY_FANFARE]: 8000,
  [MUSIC.DEFEAT]: 5000,
};

// ============================================================================
// Mock Sound Manager
// ============================================================================

type SoundCallback = (key: string, event: 'start' | 'end') => void;

/**
 * Mock sound manager that simulates audio playback without real files.
 * Useful for development and testing.
 */
export class MockSoundManager {
  private globalVolume: number = 1.0;
  private muted: boolean = false;
  private playingSounds: Set<string> = new Set();
  private callbacks: SoundCallback[] = [];

  /**
   * No-op initialization
   */
  async initialize(): Promise<void> {
    console.log('[MockAudio] Sound manager initialized (mock mode)');
  }

  /**
   * No-op load - sounds are simulated
   */
  async loadSounds(configs: MockSoundConfig[]): Promise<void> {
    console.log(`[MockAudio] "Loaded" ${configs.length} sounds (mock mode)`);
  }

  /**
   * Simulate sound playback
   */
  async play(key: string, options?: { volume?: number }): Promise<void> {
    if (this.muted) {
      console.log(`[MockAudio] Muted, skipping: ${key}`);
      return;
    }

    const duration = MOCK_SOUND_DURATIONS[key] || 100;
    const volume = (options?.volume ?? 1.0) * this.globalVolume;

    console.log(`[MockAudio] Playing: ${key} (vol: ${volume.toFixed(2)}, dur: ${duration}ms)`);
    
    this.playingSounds.add(key);
    this.callbacks.forEach((cb) => cb(key, 'start'));

    // Simulate sound ending
    setTimeout(() => {
      this.playingSounds.delete(key);
      this.callbacks.forEach((cb) => cb(key, 'end'));
    }, duration);
  }

  /**
   * Stop a sound
   */
  async stop(key: string): Promise<void> {
    if (this.playingSounds.has(key)) {
      console.log(`[MockAudio] Stopping: ${key}`);
      this.playingSounds.delete(key);
      this.callbacks.forEach((cb) => cb(key, 'end'));
    }
  }

  /**
   * Stop all sounds
   */
  async stopAll(): Promise<void> {
    console.log('[MockAudio] Stopping all sounds');
    this.playingSounds.forEach((key) => {
      this.callbacks.forEach((cb) => cb(key, 'end'));
    });
    this.playingSounds.clear();
  }

  /**
   * Set global volume
   */
  setVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume));
    console.log(`[MockAudio] Volume set to: ${this.globalVolume}`);
  }

  /**
   * Get current volume
   */
  getVolume(): number {
    return this.globalVolume;
  }

  /**
   * Set muted state
   */
  setMuted(muted: boolean): void {
    this.muted = muted;
    console.log(`[MockAudio] Muted: ${muted}`);
    if (muted) {
      this.stopAll();
    }
  }

  /**
   * Get muted state
   */
  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Check if sound is "loaded"
   */
  isLoaded(key: string): boolean {
    return key in MOCK_SOUND_DURATIONS;
  }

  /**
   * Check if sound is currently playing
   */
  isPlaying(key: string): boolean {
    return this.playingSounds.has(key);
  }

  /**
   * Add callback for sound events
   */
  onSoundEvent(callback: SoundCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index !== -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  /**
   * No-op unload
   */
  async unload(key: string): Promise<void> {
    console.log(`[MockAudio] "Unloaded": ${key}`);
  }

  /**
   * No-op unload all
   */
  async unloadAll(): Promise<void> {
    console.log('[MockAudio] "Unloaded" all sounds');
    this.playingSounds.clear();
  }
}

// ============================================================================
// Mock Music Manager
// ============================================================================

/**
 * Mock music manager for background music simulation
 */
export class MockMusicManager {
  private currentTrack: string | null = null;
  private volume: number = 0.7;
  private muted: boolean = false;
  private paused: boolean = false;

  /**
   * No-op initialization
   */
  async initialize(): Promise<void> {
    console.log('[MockAudio] Music manager initialized (mock mode)');
  }

  /**
   * No-op preload
   */
  async preload(key: string): Promise<void> {
    console.log(`[MockAudio] "Preloaded" music: ${key}`);
  }

  /**
   * Simulate playing music
   */
  async play(key: string, options?: { loop?: boolean; fadeIn?: number }): Promise<void> {
    if (this.muted) {
      console.log(`[MockAudio] Music muted, skipping: ${key}`);
      return;
    }

    if (this.currentTrack) {
      console.log(`[MockAudio] Stopping previous track: ${this.currentTrack}`);
    }

    this.currentTrack = key;
    this.paused = false;
    console.log(
      `[MockAudio] Playing music: ${key} (loop: ${options?.loop ?? true}, fadeIn: ${options?.fadeIn ?? 0}ms)`
    );
  }

  /**
   * Stop current music
   */
  async stop(fadeOut?: number): Promise<void> {
    if (this.currentTrack) {
      console.log(`[MockAudio] Stopping music: ${this.currentTrack} (fadeOut: ${fadeOut ?? 0}ms)`);
      this.currentTrack = null;
    }
  }

  /**
   * Pause current music
   */
  async pause(): Promise<void> {
    if (this.currentTrack && !this.paused) {
      console.log(`[MockAudio] Pausing music: ${this.currentTrack}`);
      this.paused = true;
    }
  }

  /**
   * Resume paused music
   */
  async resume(): Promise<void> {
    if (this.currentTrack && this.paused) {
      console.log(`[MockAudio] Resuming music: ${this.currentTrack}`);
      this.paused = false;
    }
  }

  /**
   * Set music volume
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    console.log(`[MockAudio] Music volume set to: ${this.volume}`);
  }

  /**
   * Get music volume
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * Set muted state
   */
  setMuted(muted: boolean): void {
    this.muted = muted;
    console.log(`[MockAudio] Music muted: ${muted}`);
  }

  /**
   * Get muted state
   */
  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Get current playing track
   */
  getCurrentTrack(): string | null {
    return this.currentTrack;
  }

  /**
   * Check if paused
   */
  isPaused(): boolean {
    return this.paused;
  }

  /**
   * Check if a track is "loaded"
   */
  isLoaded(key: string): boolean {
    return key in MOCK_MUSIC_DURATIONS;
  }

  /**
   * No-op unload
   */
  async unload(key: string): Promise<void> {
    console.log(`[MockAudio] "Unloaded" music: ${key}`);
    if (this.currentTrack === key) {
      this.currentTrack = null;
    }
  }

  /**
   * No-op unload all
   */
  async unloadAll(): Promise<void> {
    console.log('[MockAudio] "Unloaded" all music');
    this.currentTrack = null;
  }
}

// ============================================================================
// Singleton Instances
// ============================================================================

export const mockSoundManager = new MockSoundManager();
export const mockMusicManager = new MockMusicManager();

// ============================================================================
// Audio Files Needed Documentation
// ============================================================================

/**
 * AUDIO FILES NEEDED:
 * 
 * Place these files in the corresponding directories to enable real audio.
 * Recommended format: MP3 at 128-192kbps for good quality/size balance.
 * 
 * === Sound Effects (src/assets/audio/sfx/) ===
 * 
 * Battle:
 * - buster_shot.mp3    (~150ms) - Quick energy shot sound
 * - charge_shot.mp3    (~300ms) - Powerful charged shot
 * - charging.mp3       (~2000ms) - Charging power-up loop
 * - hit.mp3            (~100ms) - Impact/hit sound
 * - damage.mp3         (~200ms) - Taking damage sound
 * - enemy_deleted.mp3  (~500ms) - Enemy explosion/deletion
 * 
 * Chips:
 * - chip_select.mp3    (~100ms) - Selecting a chip in menu
 * - chip_use.mp3       (~200ms) - Using a chip in battle
 * - sword_slash.mp3    (~250ms) - Sword swing sound
 * - cannon_fire.mp3    (~300ms) - Cannon firing
 * - bomb_explode.mp3   (~400ms) - Bomb/area explosion
 * - recovery.mp3       (~600ms) - Healing/recovery sound
 * 
 * UI:
 * - menu_select.mp3    (~100ms) - Menu confirmation
 * - menu_cancel.mp3    (~150ms) - Menu back/cancel
 * - menu_cursor.mp3    (~50ms)  - Cursor movement
 * 
 * Events:
 * - battle_start.mp3   (~1000ms) - Battle intro sound
 * - victory.mp3        (~2000ms) - Victory fanfare
 * - defeat.mp3         (~2000ms) - Defeat sound
 * 
 * Movement:
 * - step.mp3           (~100ms) - Footstep sound
 * - panel_crack.mp3    (~300ms) - Panel cracking
 * 
 * === Music Tracks (src/assets/audio/music/) ===
 * 
 * - title.mp3          (~60s loop)  - Title screen music
 * - overworld.mp3      (~120s loop) - Overworld/exploration
 * - battle.mp3         (~90s loop)  - Standard battle theme
 * - boss_battle.mp3    (~120s loop) - Boss battle theme
 * - victory_fanfare.mp3 (~8s)       - Victory music
 * - defeat.mp3         (~5s)        - Game over music
 * 
 * STYLE REFERENCE:
 * - Sound effects: 8-bit/chiptune inspired, punchy and clear
 * - Music: GBA-era electronic, energetic for battles, relaxed for exploration
 * - Reference: Mega Man Battle Network 1-3 OST
 */
export const AUDIO_FILES_DOCUMENTATION = `
See above comment for full documentation of required audio files.
`;
