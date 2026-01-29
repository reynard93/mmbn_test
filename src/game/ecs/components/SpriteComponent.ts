/**
 * Sprite Component
 *
 * Tracks sprite rendering information including sprite key,
 * current animation frame, and animation state.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Sprite Component
// ============================================================================

/**
 * Sprite component interface
 */
export interface SpriteComponent extends Component {
  readonly type: typeof ComponentTypes.SPRITE;
  /** Sprite sheet/atlas key */
  spriteKey: string;
  /** Current frame index in the sprite sheet */
  frameIndex: number;
  /** Current animation name (e.g., "idle", "walk", "attack") */
  animation: string;
  /** Whether sprite is flipped horizontally */
  flipX: boolean;
  /** Whether sprite is flipped vertically */
  flipY: boolean;
  /** Sprite opacity (0-1) */
  opacity: number;
  /** Sprite tint color (hex string, e.g., "#ffffff") */
  tint: string | null;
  /** Z-index for render ordering */
  zIndex: number;
}

/**
 * Create a sprite component
 * @param spriteKey - Sprite sheet/atlas key
 * @param options - Optional sprite settings
 * @returns Sprite component
 */
export function createSpriteComponent(
  spriteKey: string,
  options: Partial<Omit<SpriteComponent, "type" | "spriteKey">> = {}
): SpriteComponent {
  return {
    type: ComponentTypes.SPRITE,
    spriteKey,
    frameIndex: options.frameIndex ?? 0,
    animation: options.animation ?? "idle",
    flipX: options.flipX ?? false,
    flipY: options.flipY ?? false,
    opacity: options.opacity ?? 1,
    tint: options.tint ?? null,
    zIndex: options.zIndex ?? 0,
  };
}

/**
 * Type guard for sprite component
 */
export function isSpriteComponent(
  component: Component
): component is SpriteComponent {
  return component.type === ComponentTypes.SPRITE;
}
