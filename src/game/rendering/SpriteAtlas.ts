/**
 * SpriteAtlas - Sprite sheet/atlas management for Skia rendering
 *
 * Manages sprite sheets with frame data for efficient GPU-accelerated
 * sprite rendering using @shopify/react-native-skia.
 */

import type { SkImage } from "@shopify/react-native-skia";

// ============================================================================
// Types
// ============================================================================

/**
 * Single frame within a sprite sheet
 */
export interface SpriteFrame {
  /** X position in atlas (pixels) */
  x: number;
  /** Y position in atlas (pixels) */
  y: number;
  /** Frame width (pixels) */
  width: number;
  /** Frame height (pixels) */
  height: number;
  /** Frame duration in milliseconds (for animation) */
  duration?: number;
  /** Optional anchor point X (0-1, default 0.5) */
  anchorX?: number;
  /** Optional anchor point Y (0-1, default 0.5) */
  anchorY?: number;
}

/**
 * Animation definition - sequence of frames
 */
export interface SpriteAnimation {
  /** Frames in this animation */
  frames: SpriteFrame[];
  /** Whether animation loops (default true) */
  loop?: boolean;
  /** Default FPS for this animation */
  fps?: number;
}

/**
 * Complete sprite sheet definition
 */
export interface SpriteSheet {
  /** Loaded Skia image */
  image: SkImage;
  /** Named animations with their frames */
  animations: Record<string, SpriteAnimation>;
  /** Default animation to play */
  defaultAnimation: string;
  /** Atlas image width */
  width: number;
  /** Atlas image height */
  height: number;
}

/**
 * Frame data format for loading sprite sheets
 * Maps animation names to frame definitions
 */
export interface FrameData {
  animations: Record<
    string,
    {
      frames: Array<{
        x: number;
        y: number;
        width: number;
        height: number;
        duration?: number;
        anchorX?: number;
        anchorY?: number;
      }>;
      loop?: boolean;
      fps?: number;
    }
  >;
  defaultAnimation: string;
}

/**
 * Atlas load result
 */
export interface AtlasLoadResult {
  success: boolean;
  error?: string;
}

// ============================================================================
// SpriteAtlasManager
// ============================================================================

/**
 * Manages sprite atlases/sheets for the game
 *
 * Usage:
 * ```typescript
 * const manager = new SpriteAtlasManager();
 *
 * // Load an atlas
 * await manager.loadAtlas('megaman', megamanImage, megamanFrameData);
 *
 * // Get a frame for rendering
 * const frame = manager.getFrame('megaman', 'idle', 0);
 *
 * // Get animation info
 * const length = manager.getAnimationLength('megaman', 'idle');
 * ```
 */
export class SpriteAtlasManager {
  /** Loaded sprite sheets indexed by key */
  private atlases: Map<string, SpriteSheet> = new Map();

  /** Pending load promises for deduplication */
  private loadingPromises: Map<string, Promise<AtlasLoadResult>> = new Map();

  // ==========================================================================
  // Atlas Loading
  // ==========================================================================

  /**
   * Load a sprite atlas
   * @param key - Unique identifier for this atlas
   * @param image - Loaded SkImage from useImage hook
   * @param frameData - Frame definitions for animations
   * @returns Promise resolving when atlas is ready
   */
  loadAtlas(
    key: string,
    image: SkImage,
    frameData: FrameData
  ): Promise<AtlasLoadResult> {
    // Return existing if already loaded
    if (this.atlases.has(key)) {
      return Promise.resolve({ success: true });
    }

    // Return pending promise if already loading
    const pending = this.loadingPromises.get(key);
    if (pending) {
      return pending;
    }

    // Create and store the load promise
    const loadPromise = this.doLoadAtlas(key, image, frameData);
    this.loadingPromises.set(key, loadPromise);

    return loadPromise;
  }

  /**
   * Internal atlas loading implementation
   */
  private async doLoadAtlas(
    key: string,
    image: SkImage,
    frameData: FrameData
  ): Promise<AtlasLoadResult> {
    try {
      // Convert frame data to SpriteSheet format
      const animations: Record<string, SpriteAnimation> = {};

      for (const [animName, animData] of Object.entries(frameData.animations)) {
        animations[animName] = {
          frames: animData.frames.map((f) => ({
            x: f.x,
            y: f.y,
            width: f.width,
            height: f.height,
            duration: f.duration,
            anchorX: f.anchorX,
            anchorY: f.anchorY,
          })),
          loop: animData.loop ?? true,
          fps: animData.fps ?? 12,
        };
      }

      const spriteSheet: SpriteSheet = {
        image,
        animations,
        defaultAnimation: frameData.defaultAnimation,
        width: image.width(),
        height: image.height(),
      };

      this.atlases.set(key, spriteSheet);
      this.loadingPromises.delete(key);

      return { success: true };
    } catch (error) {
      this.loadingPromises.delete(key);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Register a pre-built sprite sheet directly
   * Useful for programmatically created atlases
   */
  registerAtlas(key: string, spriteSheet: SpriteSheet): void {
    this.atlases.set(key, spriteSheet);
  }

  /**
   * Unload an atlas to free memory
   */
  unloadAtlas(key: string): boolean {
    return this.atlases.delete(key);
  }

  /**
   * Clear all loaded atlases
   */
  clear(): void {
    this.atlases.clear();
    this.loadingPromises.clear();
  }

  // ==========================================================================
  // Frame Access
  // ==========================================================================

  /**
   * Get a specific frame from an atlas
   * @param atlasKey - Atlas identifier
   * @param animation - Animation name
   * @param frameIndex - Frame index within animation
   * @returns SpriteFrame or null if not found
   */
  getFrame(
    atlasKey: string,
    animation: string,
    frameIndex: number
  ): SpriteFrame | null {
    const sheet = this.atlases.get(atlasKey);
    if (!sheet) return null;

    const anim = sheet.animations[animation];
    if (!anim || anim.frames.length === 0) return null;

    // Wrap frame index for looping animations
    const wrappedIndex = frameIndex % anim.frames.length;
    return anim.frames[wrappedIndex] ?? null;
  }

  /**
   * Get the sprite sheet image for an atlas
   */
  getImage(atlasKey: string): SkImage | null {
    return this.atlases.get(atlasKey)?.image ?? null;
  }

  /**
   * Get the full sprite sheet data
   */
  getSpriteSheet(atlasKey: string): SpriteSheet | null {
    return this.atlases.get(atlasKey) ?? null;
  }

  /**
   * Get animation data
   */
  getAnimation(
    atlasKey: string,
    animation: string
  ): SpriteAnimation | null {
    const sheet = this.atlases.get(atlasKey);
    return sheet?.animations[animation] ?? null;
  }

  // ==========================================================================
  // Animation Info
  // ==========================================================================

  /**
   * Get number of frames in an animation
   */
  getAnimationLength(atlasKey: string, animation: string): number {
    const anim = this.getAnimation(atlasKey, animation);
    return anim?.frames.length ?? 0;
  }

  /**
   * Get total duration of an animation in milliseconds
   */
  getAnimationDuration(atlasKey: string, animation: string): number {
    const anim = this.getAnimation(atlasKey, animation);
    if (!anim) return 0;

    const fps = anim.fps ?? 12;
    const frameDuration = 1000 / fps;

    return anim.frames.reduce(
      (total, frame) => total + (frame.duration ?? frameDuration),
      0
    );
  }

  /**
   * Get default animation name for an atlas
   */
  getDefaultAnimation(atlasKey: string): string | null {
    return this.atlases.get(atlasKey)?.defaultAnimation ?? null;
  }

  /**
   * Get all animation names for an atlas
   */
  getAnimationNames(atlasKey: string): string[] {
    const sheet = this.atlases.get(atlasKey);
    return sheet ? Object.keys(sheet.animations) : [];
  }

  /**
   * Check if an atlas is loaded
   */
  hasAtlas(atlasKey: string): boolean {
    return this.atlases.has(atlasKey);
  }

  /**
   * Check if an animation exists
   */
  hasAnimation(atlasKey: string, animation: string): boolean {
    const sheet = this.atlases.get(atlasKey);
    return sheet ? animation in sheet.animations : false;
  }

  // ==========================================================================
  // Frame Calculation Helpers
  // ==========================================================================

  /**
   * Calculate frame index from elapsed time
   * @param atlasKey - Atlas identifier
   * @param animation - Animation name
   * @param elapsedMs - Elapsed time in milliseconds
   * @param loop - Whether to loop (default from animation)
   * @returns Frame index and whether animation is complete
   */
  getFrameAtTime(
    atlasKey: string,
    animation: string,
    elapsedMs: number,
    loop?: boolean
  ): { frameIndex: number; isComplete: boolean } {
    const anim = this.getAnimation(atlasKey, animation);
    if (!anim || anim.frames.length === 0) {
      return { frameIndex: 0, isComplete: true };
    }

    const shouldLoop = loop ?? anim.loop ?? true;
    const fps = anim.fps ?? 12;
    const defaultFrameDuration = 1000 / fps;

    // Calculate total duration
    let totalDuration = 0;
    const frameTimes: number[] = [];

    for (const frame of anim.frames) {
      frameTimes.push(totalDuration);
      totalDuration += frame.duration ?? defaultFrameDuration;
    }

    // Handle looping
    let effectiveTime = elapsedMs;
    let isComplete = false;

    if (shouldLoop) {
      effectiveTime = elapsedMs % totalDuration;
    } else if (elapsedMs >= totalDuration) {
      isComplete = true;
      effectiveTime = totalDuration - 1;
    }

    // Find current frame
    let frameIndex = 0;
    for (let i = frameTimes.length - 1; i >= 0; i--) {
      const time = frameTimes[i];
      if (time !== undefined && effectiveTime >= time) {
        frameIndex = i;
        break;
      }
    }

    return { frameIndex, isComplete };
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

/**
 * Global sprite atlas manager instance
 * Use this for game-wide sprite management
 */
export const spriteAtlasManager = new SpriteAtlasManager();

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a new SpriteAtlasManager instance
 * Use when you need isolated atlas management
 */
export function createSpriteAtlasManager(): SpriteAtlasManager {
  return new SpriteAtlasManager();
}

/**
 * Create frame data for a simple grid-based sprite sheet
 * @param frameWidth - Width of each frame
 * @param frameHeight - Height of each frame
 * @param columns - Number of columns in sheet
 * @param animations - Animation definitions
 */
export function createGridFrameData(
  frameWidth: number,
  frameHeight: number,
  columns: number,
  animations: Record<
    string,
    {
      startFrame: number;
      frameCount: number;
      fps?: number;
      loop?: boolean;
    }
  >,
  defaultAnimation: string
): FrameData {
  const result: FrameData = {
    animations: {},
    defaultAnimation,
  };

  for (const [name, config] of Object.entries(animations)) {
    const frames: SpriteFrame[] = [];

    for (let i = 0; i < config.frameCount; i++) {
      const frameIndex = config.startFrame + i;
      const col = frameIndex % columns;
      const row = Math.floor(frameIndex / columns);

      frames.push({
        x: col * frameWidth,
        y: row * frameHeight,
        width: frameWidth,
        height: frameHeight,
      });
    }

    result.animations[name] = {
      frames,
      fps: config.fps ?? 12,
      loop: config.loop ?? true,
    };
  }

  return result;
}
