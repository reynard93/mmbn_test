/**
 * Background music manager with fade transitions
 * Uses expo-av Audio.Sound for playback
 */

import { Audio, AVPlaybackSource, AVPlaybackStatus } from 'expo-av';

export interface MusicTrack {
  key: string;
  source: AVPlaybackSource; // require('./music.mp3') or { uri: '...' }
  loopStart?: number; // Position in ms to loop back to (for seamless looping)
  loopEnd?: number; // Position in ms to trigger loop (if not set, loops at end)
  volume?: number; // Track-specific volume (default: 1.0)
}

const FADE_INTERVAL_MS = 50; // Update interval for fades

export class MusicManager {
  private currentTrack: Audio.Sound | null = null;
  private currentKey: string | null = null;
  private tracks: Map<string, MusicTrack> = new Map();
  private globalVolume: number = 1.0;
  private muted: boolean = false;
  private initialized: boolean = false;
  private fadeInterval: ReturnType<typeof setInterval> | null = null;

  /**
   * Initialize audio mode for music playback
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });

    this.initialized = true;
  }

  /**
   * Register a music track (does not load it yet)
   */
  registerTrack(track: MusicTrack): void {
    this.tracks.set(track.key, track);
  }

  /**
   * Register multiple music tracks
   */
  registerTracks(tracks: MusicTrack[]): void {
    tracks.forEach((track) => this.registerTrack(track));
  }

   /**
    * Load and prepare a track for playback
    */
   async loadTrack(key: string): Promise<void> {
     await this.initialize();

     const trackConfig = this.tracks.get(key);
     if (!trackConfig) {
       console.warn(`[MusicManager] Music track not registered: ${key}`);
       return;
     }

     // Unload current track if different
     if (this.currentTrack && this.currentKey !== key) {
       try {
         await this.currentTrack.unloadAsync();
       } catch (error) {
         console.warn(`[MusicManager] Error unloading previous track:`, error);
       }
       this.currentTrack = null;
       this.currentKey = null;
     }

     // Create new sound if needed
     if (!this.currentTrack) {
       try {
         const { sound } = await Audio.Sound.createAsync(
           trackConfig.source,
           {
             shouldPlay: false,
             isLooping: true,
             volume: this.muted ? 0 : (trackConfig.volume ?? 1.0) * this.globalVolume,
           },
           this.createPlaybackStatusCallback(trackConfig)
         );

         this.currentTrack = sound;
         this.currentKey = key;
       } catch (error) {
         console.warn(`[MusicManager] Failed to load music track "${key}":`, error);
         this.currentTrack = null;
         this.currentKey = null;
       }
     }
   }

  /**
   * Create callback for handling loop points
   */
  private createPlaybackStatusCallback(
    trackConfig: MusicTrack
  ): (status: AVPlaybackStatus) => void {
    return (status: AVPlaybackStatus) => {
      if (!status.isLoaded) return;

      // Handle custom loop points
      if (trackConfig.loopEnd && trackConfig.loopStart !== undefined) {
        if (status.positionMillis >= trackConfig.loopEnd) {
          this.currentTrack?.setPositionAsync(trackConfig.loopStart);
        }
      }
    };
  }

   /**
    * Play music track
    */
   async play(key: string, fadeIn?: number): Promise<void> {
     await this.loadTrack(key);

     if (!this.currentTrack) {
       console.debug(`[MusicManager] Audio file not available, skipping: ${key}`);
       return;
     }

     const trackConfig = this.tracks.get(key);
     const targetVolume = this.muted ? 0 : (trackConfig?.volume ?? 1.0) * this.globalVolume;

     try {
       if (fadeIn && fadeIn > 0) {
         // Start at 0 volume and fade in
         await this.currentTrack.setVolumeAsync(0);
         await this.currentTrack.playAsync();
         await this.fadeVolume(0, targetVolume, fadeIn);
       } else {
         await this.currentTrack.setVolumeAsync(targetVolume);
         await this.currentTrack.playAsync();
       }
     } catch (error) {
       console.error(`[MusicManager] Error playing music ${key}:`, error);
     }
   }

   /**
    * Stop music with optional fade out
    */
   async stop(fadeOut?: number): Promise<void> {
     if (!this.currentTrack) return;

     this.clearFadeInterval();

     try {
       if (fadeOut && fadeOut > 0) {
         const status = await this.currentTrack.getStatusAsync();
         if (status.isLoaded) {
           await this.fadeVolume(status.volume, 0, fadeOut);
         }
       }

       await this.currentTrack.stopAsync();
       await this.currentTrack.setPositionAsync(0);
     } catch (error) {
       console.error(`[MusicManager] Error stopping music:`, error);
     }
   }

   /**
    * Pause music
    */
   async pause(): Promise<void> {
     if (!this.currentTrack) return;
     try {
       await this.currentTrack.pauseAsync();
     } catch (error) {
       console.error(`[MusicManager] Error pausing music:`, error);
     }
   }

   /**
    * Resume music
    */
   async resume(): Promise<void> {
     if (!this.currentTrack) return;
     try {
       await this.currentTrack.playAsync();
     } catch (error) {
       console.error(`[MusicManager] Error resuming music:`, error);
     }
   }

   /**
    * Cross-fade between tracks
    */
   async crossFade(toKey: string, duration: number = 1000): Promise<void> {
     if (this.currentKey === toKey) return;

     const oldTrack = this.currentTrack;

     // Load new track
     const newTrackConfig = this.tracks.get(toKey);
     if (!newTrackConfig) {
       console.warn(`[MusicManager] Music track not registered: ${toKey}`);
       return;
     }

     await this.initialize();

     try {
       // Create new track
       const { sound: newTrack } = await Audio.Sound.createAsync(
         newTrackConfig.source,
         {
           shouldPlay: false,
           isLooping: true,
           volume: 0,
         },
         this.createPlaybackStatusCallback(newTrackConfig)
       );

       // Start new track
       this.currentTrack = newTrack;
       this.currentKey = toKey;
       await newTrack.playAsync();

       // Cross-fade
       const targetVolume = this.muted ? 0 : (newTrackConfig.volume ?? 1.0) * this.globalVolume;
       const steps = Math.ceil(duration / FADE_INTERVAL_MS);
       let step = 0;

       let oldVolume = 0;
       if (oldTrack) {
         const oldStatus = await oldTrack.getStatusAsync();
         if (oldStatus.isLoaded) {
           oldVolume = oldStatus.volume;
         }
       }

       this.clearFadeInterval();

       await new Promise<void>((resolve) => {
         this.fadeInterval = setInterval(async () => {
           step++;
           const progress = step / steps;

           // Fade out old track
           if (oldTrack) {
             const oldNewVolume = oldVolume * (1 - progress);
             await oldTrack.setVolumeAsync(Math.max(0, oldNewVolume)).catch(console.error);
           }

           // Fade in new track
           const newVolume = targetVolume * progress;
           await newTrack.setVolumeAsync(Math.min(targetVolume, newVolume)).catch(console.error);

           if (step >= steps) {
             this.clearFadeInterval();

             // Cleanup old track
             if (oldTrack) {
               await oldTrack.stopAsync().catch(console.error);
               await oldTrack.unloadAsync().catch(console.error);
             }

             resolve();
           }
         }, FADE_INTERVAL_MS);
       });
     } catch (error) {
       console.warn(`[MusicManager] Failed to cross-fade to "${toKey}":`, error);
       this.currentTrack = null;
       this.currentKey = null;
     }
   }

  /**
   * Fade volume from one level to another
   */
  private async fadeVolume(
    from: number,
    to: number,
    duration: number
  ): Promise<void> {
    if (!this.currentTrack) return;

    this.clearFadeInterval();

    const steps = Math.ceil(duration / FADE_INTERVAL_MS);
    let step = 0;

    return new Promise((resolve) => {
      this.fadeInterval = setInterval(async () => {
        step++;
        const progress = step / steps;
        const volume = from + (to - from) * progress;

        if (this.currentTrack) {
          await this.currentTrack.setVolumeAsync(Math.max(0, Math.min(1, volume)));
        }

        if (step >= steps) {
          this.clearFadeInterval();
          resolve();
        }
      }, FADE_INTERVAL_MS);
    });
  }

  /**
   * Clear any active fade interval
   */
  private clearFadeInterval(): void {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
  }

  /**
   * Set global volume (0.0 to 1.0)
   */
  setVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume));

    if (this.currentTrack && this.currentKey) {
      const trackConfig = this.tracks.get(this.currentKey);
      const finalVolume = this.muted ? 0 : (trackConfig?.volume ?? 1.0) * this.globalVolume;
      this.currentTrack.setVolumeAsync(finalVolume).catch(console.error);
    }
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

    if (this.currentTrack && this.currentKey) {
      const trackConfig = this.tracks.get(this.currentKey);
      const finalVolume = muted ? 0 : (trackConfig?.volume ?? 1.0) * this.globalVolume;
      this.currentTrack.setVolumeAsync(finalVolume).catch(console.error);
    }
  }

  /**
   * Get muted state
   */
  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Get currently playing track key
   */
  getCurrentTrack(): string | null {
    return this.currentKey;
  }

  /**
   * Check if music is currently playing
   */
  async isPlaying(): Promise<boolean> {
    if (!this.currentTrack) return false;

    const status = await this.currentTrack.getStatusAsync();
    return status.isLoaded && status.isPlaying;
  }

   /**
    * Cleanup - unload current track
    */
   async unload(): Promise<void> {
     this.clearFadeInterval();

     if (this.currentTrack) {
       try {
         await this.currentTrack.unloadAsync();
       } catch (error) {
         console.error(`[MusicManager] Error unloading music:`, error);
       }
       this.currentTrack = null;
       this.currentKey = null;
     }
   }
}

// Singleton instance
export const musicManager = new MusicManager();
