/**
 * Health Component
 *
 * Tracks entity health points (HP) for damage and healing.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Health Component
// ============================================================================

/**
 * Health component interface
 */
export interface HealthComponent extends Component {
  readonly type: typeof ComponentTypes.HEALTH;
  /** Current HP */
  current: number;
  /** Maximum HP */
  max: number;
  /** Invincibility frames remaining (0 = can take damage) */
  invincibilityFrames: number;
  /** Whether entity is dead (current <= 0) */
  isDead: boolean;
}

/**
 * Create a health component
 * @param max - Maximum HP
 * @param current - Current HP (defaults to max)
 * @returns Health component
 */
export function createHealthComponent(
  max: number,
  current?: number
): HealthComponent {
  const hp = current ?? max;
  return {
    type: ComponentTypes.HEALTH,
    current: hp,
    max,
    invincibilityFrames: 0,
    isDead: hp <= 0,
  };
}

/**
 * Apply damage to health component (returns new component, doesn't mutate)
 * @param health - Health component
 * @param damage - Damage amount
 * @param ignoreInvincibility - Whether to ignore invincibility frames
 * @returns Updated health component
 */
export function applyDamage(
  health: HealthComponent,
  damage: number,
  ignoreInvincibility: boolean = false
): HealthComponent {
  // Can't damage if invincible (unless ignored)
  if (health.invincibilityFrames > 0 && !ignoreInvincibility) {
    return health;
  }

  const newCurrent = Math.max(0, health.current - damage);
  return {
    ...health,
    current: newCurrent,
    isDead: newCurrent <= 0,
  };
}

/**
 * Apply healing to health component (returns new component, doesn't mutate)
 * @param health - Health component
 * @param amount - Healing amount
 * @returns Updated health component
 */
export function applyHealing(
  health: HealthComponent,
  amount: number
): HealthComponent {
  const newCurrent = Math.min(health.max, health.current + amount);
  return {
    ...health,
    current: newCurrent,
    isDead: newCurrent <= 0,
  };
}

/**
 * Type guard for health component
 */
export function isHealthComponent(
  component: Component
): component is HealthComponent {
  return component.type === ComponentTypes.HEALTH;
}
