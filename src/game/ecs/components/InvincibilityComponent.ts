/**
 * Invincibility Component
 *
 * Tracks invincibility frames after an entity takes damage.
 * Used to prevent damage spam and provide visual feedback.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Invincibility Component
// ============================================================================

/**
 * Invincibility component interface
 */
export interface InvincibilityComponent extends Component {
  readonly type: typeof ComponentTypes.INVINCIBILITY;
  /** Number of invincibility frames remaining (0 = vulnerable) */
  framesRemaining: number;
  /** Total invincibility duration in frames */
  totalFrames: number;
  /** Whether the entity is currently invincible */
  isInvincible: boolean;
}

/**
 * Create an invincibility component
 * @param durationFrames - Total invincibility duration in frames
 * @returns Invincibility component
 */
export function createInvincibilityComponent(
  durationFrames: number = 60
): InvincibilityComponent {
  return {
    type: ComponentTypes.INVINCIBILITY,
    framesRemaining: durationFrames,
    totalFrames: durationFrames,
    isInvincible: durationFrames > 0,
  };
}

/**
 * Update invincibility frames (call once per frame)
 * @param invincibility - Invincibility component
 * @param frameCount - Number of frames to decrement (default 1)
 * @returns Updated invincibility component
 */
export function updateInvincibility(
  invincibility: InvincibilityComponent,
  frameCount: number = 1
): InvincibilityComponent {
  const newFramesRemaining = Math.max(0, invincibility.framesRemaining - frameCount);
  return {
    ...invincibility,
    framesRemaining: newFramesRemaining,
    isInvincible: newFramesRemaining > 0,
  };
}

/**
 * Grant invincibility to an entity
 * @param invincibility - Invincibility component
 * @param durationFrames - New invincibility duration in frames
 * @returns Updated invincibility component
 */
export function grantInvincibility(
  invincibility: InvincibilityComponent,
  durationFrames: number
): InvincibilityComponent {
  return {
    ...invincibility,
    framesRemaining: durationFrames,
    totalFrames: durationFrames,
    isInvincible: true,
  };
}

/**
 * Remove invincibility immediately
 * @param invincibility - Invincibility component
 * @returns Updated invincibility component
 */
export function removeInvincibility(
  invincibility: InvincibilityComponent
): InvincibilityComponent {
  return {
    ...invincibility,
    framesRemaining: 0,
    isInvincible: false,
  };
}

/**
 * Check if invincibility is about to expire (within threshold frames)
 * @param invincibility - Invincibility component
 * @param thresholdFrames - Frames threshold (default 10)
 * @returns true if invincibility expires soon
 */
export function isInvincibilityExpiring(
  invincibility: InvincibilityComponent,
  thresholdFrames: number = 10
): boolean {
  return invincibility.framesRemaining > 0 &&
    invincibility.framesRemaining <= thresholdFrames;
}

/**
 * Get invincibility progress as a percentage (0-1)
 * @param invincibility - Invincibility component
 * @returns Progress value (1 = full invincibility, 0 = no invincibility)
 */
export function getInvincibilityProgress(
  invincibility: InvincibilityComponent
): number {
  if (invincibility.totalFrames === 0) return 0;
  return invincibility.framesRemaining / invincibility.totalFrames;
}

/**
 * Type guard for invincibility component
 */
export function isInvincibilityComponent(
  component: Component
): component is InvincibilityComponent {
  return component.type === ComponentTypes.INVINCIBILITY;
}
