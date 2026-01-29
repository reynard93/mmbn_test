/**
 * Sound effect manager with pooling for rapid-fire sounds
 * Uses expo-av Audio.Sound for playback
 */

import { Audio, AVPlaybackSource } from 'expo-av';

export interface SoundConfig {
  key: string;
  source: AVPlaybackSource; // require('./sound.mp3') or { uri: '...' }
  volume?: number;
  poolSize?: number; // For frequently played sounds (default: 1)
}

interface SoundPool {
  sounds: Audio.Sound[];
  volume: number;
}

export class SoundManager {
  private pools: Map<string, SoundPool> = new Map();
  private currentIndices: Map<string, number> = new Map();
  private globalVolume: number = 1.0;
  private muted: boolean = false;
  private initialized: boolean = false;

  /**
   * Initialize audio mode for sound effects
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    this.initialized = true;
  }

   /**
    * Load sounds at game start
    * Creates sound pools for frequently played sounds
    */
   async loadSounds(configs: SoundConfig[]): Promise<void> {
     await this.initialize();

     const loadPromises = configs.map(async (config) => {
       const poolSize = config.poolSize ?? 1;
       const sounds: Audio.Sound[] = [];

       try {
         // Create pool of sound instances
         for (let i = 0; i < poolSize; i++) {
           const { sound } = await Audio.Sound.createAsync(config.source, {
             shouldPlay: false,
             volume: (config.volume ?? 1.0) * this.globalVolume,
           });
           sounds.push(sound);
         }

         this.pools.set(config.key, {
           sounds,
           volume: config.volume ?? 1.0,
         });
         this.currentIndices.set(config.key, 0);
       } catch (error) {
         console.warn(`[SoundManager] Failed to load sound "${config.key}":`, error);
         // Still register the key with empty pool so play() doesn't crash
         this.pools.set(config.key, {
           sounds: [],
           volume: config.volume ?? 1.0,
         });
         this.currentIndices.set(config.key, 0);
       }
     });

     await Promise.all(loadPromises);
   }

  /**
   * Load a single sound
   */
  async loadSound(config: SoundConfig): Promise<void> {
    await this.loadSounds([config]);
  }

   /**
    * Play sound by key (with pooling for rapid fire)
    * Uses round-robin through pool to prevent audio clipping
    */
   async play(
     key: string,
     options?: { volume?: number }
   ): Promise<void> {
     if (this.muted) return;

     const pool = this.pools.get(key);
     if (!pool) {
       console.warn(`[SoundManager] Sound not loaded: ${key}`);
       return;
     }

     // Handle empty pool (audio file failed to load)
     if (pool.sounds.length === 0) {
       console.debug(`[SoundManager] Audio file not available, skipping: ${key}`);
       return;
     }

     // Get next sound in pool (round-robin)
     const currentIndex = this.currentIndices.get(key) ?? 0;
     const sound = pool.sounds[currentIndex];

     if (!sound) {
       console.warn(`[SoundManager] Sound pool empty for: ${key}`);
       return;
     }

     // Move to next sound in pool
     this.currentIndices.set(key, (currentIndex + 1) % pool.sounds.length);

     try {
       // Calculate final volume
       const soundVolume = options?.volume ?? pool.volume;
       const finalVolume = soundVolume * this.globalVolume;

       // Stop if playing, reset position, set volume, and play
       await sound.stopAsync();
       await sound.setPositionAsync(0);
       await sound.setVolumeAsync(finalVolume);
       await sound.playAsync();
     } catch (error) {
       console.error(`[SoundManager] Error playing sound ${key}:`, error);
     }
   }

  /**
   * Stop all instances of a sound
   */
  async stop(key: string): Promise<void> {
    const pool = this.pools.get(key);
    if (!pool) return;

    const stopPromises = pool.sounds.map((sound) => sound.stopAsync());
    await Promise.all(stopPromises);
  }

  /**
   * Stop all sounds
   */
  async stopAll(): Promise<void> {
    const stopPromises: Promise<unknown>[] = [];

    this.pools.forEach((pool) => {
      pool.sounds.forEach((sound) => {
        stopPromises.push(sound.stopAsync());
      });
    });

    await Promise.all(stopPromises);
  }

  /**
   * Set global volume (0.0 to 1.0)
   */
  setVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume));

    // Update all loaded sounds
    this.pools.forEach((pool) => {
      const finalVolume = pool.volume * this.globalVolume;
      pool.sounds.forEach((sound) => {
        sound.setVolumeAsync(finalVolume).catch(console.error);
      });
    });
  }

  /**
   * Get current global volume
   */
  getVolume(): number {
    return this.globalVolume;
  }

  /**
   * Set muted state
   */
  setMuted(muted: boolean): void {
    this.muted = muted;

    if (muted) {
      this.stopAll().catch(console.error);
    }
  }

  /**
   * Get muted state
   */
  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Check if a sound is loaded
   */
  isLoaded(key: string): boolean {
    return this.pools.has(key);
  }

  /**
   * Unload a specific sound
   */
  async unload(key: string): Promise<void> {
    const pool = this.pools.get(key);
    if (!pool) return;

    const unloadPromises = pool.sounds.map((sound) => sound.unloadAsync());
    await Promise.all(unloadPromises);

    this.pools.delete(key);
    this.currentIndices.delete(key);
  }

  /**
   * Cleanup - unload all sounds
   */
  async unloadAll(): Promise<void> {
    const unloadPromises: Promise<unknown>[] = [];

    this.pools.forEach((pool) => {
      pool.sounds.forEach((sound) => {
        unloadPromises.push(sound.unloadAsync());
      });
    });

    await Promise.all(unloadPromises);

    this.pools.clear();
    this.currentIndices.clear();
  }
}

// Singleton instance
export const soundManager = new SoundManager();
