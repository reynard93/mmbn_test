/**
 * Invincibility System
 *
 * Handles invincibility frames (I-frames) after taking damage.
 * Based on MECHANICS.md Section 1.1 - Brief period after taking damage
 */

import type { World } from "../ecs/World";
import type { EntityId } from "../ecs/types";
import { ComponentTypes } from "../ecs/types";
import type { HealthComponent } from "../ecs/components/HealthComponent";

// ============================================================================
// Invincibility Constants
// ============================================================================

/**
 * Default invincibility duration in milliseconds
 * Standard I-frames after taking damage
 */
export const INVINCIBILITY_DURATION = 500; // 0.5 seconds

/**
 * Extended invincibility duration (for certain attacks/effects)
 */
export const EXTENDED_INVINCIBILITY_DURATION = 1000; // 1 second

/**
 * Invincibility flash rate (for visual feedback)
 * Entity flashes visible/invisible at this rate during I-frames
 */
export const INVINCIBILITY_FLASH_RATE = 100; // ms per flash cycle

// ============================================================================
// Invincibility Data
// ============================================================================

/**
 * Invincibility state for an entity
 */
export interface InvincibilityState {
  /** Entity ID */
  entityId: EntityId;
  /** Remaining invincibility time in milliseconds */
  remainingTime: number;
  /** Total invincibility duration (for progress calculation) */
  totalDuration: number;
  /** Whether entity should be visible (for flashing effect) */
  isVisible: boolean;
  /** Time since last flash toggle */
  flashTimer: number;
}

// ============================================================================
// Invincibility System
// ============================================================================

/**
 * Invincibility System - Manages I-frames for all entities
 */
export class InvincibilitySystem {
  /** Active invincibility states */
  private invincibilityStates: Map<EntityId, InvincibilityState> = new Map();

  /**
   * Grant invincibility frames to an entity
   * @param world - ECS World
   * @param entityId - Entity to grant I-frames
   * @param duration - Duration in milliseconds (default: INVINCIBILITY_DURATION)
   */
  grantInvincibility(
    world: World,
    entityId: EntityId,
    duration: number = INVINCIBILITY_DURATION
  ): void {
    const entity = world.getEntity(entityId);
    if (!entity) return;

    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (!health) return;

    // Update health component's invincibility frames
    // Convert ms to frames (assuming 60fps)
    const frames = Math.ceil((duration / 1000) * 60);
    const updatedHealth: HealthComponent = {
      ...health,
      invincibilityFrames: frames,
    };
    entity.addComponent(updatedHealth);

    // Track in our system for visual effects
    const existingState = this.invincibilityStates.get(entityId);
    if (existingState && existingState.remainingTime > duration) {
      // Don't override longer existing invincibility
      return;
    }

    this.invincibilityStates.set(entityId, {
      entityId,
      remainingTime: duration,
      totalDuration: duration,
      isVisible: true,
      flashTimer: 0,
    });
  }

  /**
   * Update all invincibility timers
   * @param world - ECS World
   * @param delta - Time elapsed in milliseconds
   */
  update(world: World, delta: number): void {
    const toRemove: EntityId[] = [];

    for (const [entityId, state] of this.invincibilityStates) {
      // Update remaining time
      state.remainingTime -= delta;

      // Update flash timer for visual effect
      state.flashTimer += delta;
      if (state.flashTimer >= INVINCIBILITY_FLASH_RATE) {
        state.isVisible = !state.isVisible;
        state.flashTimer = 0;
      }

      // Check if invincibility expired
      if (state.remainingTime <= 0) {
        toRemove.push(entityId);

        // Update health component
        const entity = world.getEntity(entityId);
        if (entity) {
          const health = entity.getComponent<HealthComponent>(
            ComponentTypes.HEALTH
          );
          if (health) {
            const updatedHealth: HealthComponent = {
              ...health,
              invincibilityFrames: 0,
            };
            entity.addComponent(updatedHealth);
          }
        }
      } else {
        // Update health component frames
        const entity = world.getEntity(entityId);
        if (entity) {
          const health = entity.getComponent<HealthComponent>(
            ComponentTypes.HEALTH
          );
          if (health) {
            const frames = Math.ceil((state.remainingTime / 1000) * 60);
            const updatedHealth: HealthComponent = {
              ...health,
              invincibilityFrames: frames,
            };
            entity.addComponent(updatedHealth);
          }
        }
      }
    }

    // Clean up expired states
    for (const entityId of toRemove) {
      this.invincibilityStates.delete(entityId);
    }
  }

  /**
   * Check if an entity is currently invincible
   * @param world - ECS World
   * @param entityId - Entity to check
   * @returns true if entity has active I-frames
   */
  isInvincible(world: World, entityId: EntityId): boolean {
    // Check our tracked state first
    const state = this.invincibilityStates.get(entityId);
    if (state && state.remainingTime > 0) {
      return true;
    }

    // Fall back to health component check
    const entity = world.getEntity(entityId);
    if (!entity) return false;

    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    return health ? health.invincibilityFrames > 0 : false;
  }

  /**
   * Get invincibility state for an entity
   * @param entityId - Entity to check
   * @returns Invincibility state or undefined
   */
  getInvincibilityState(entityId: EntityId): InvincibilityState | undefined {
    return this.invincibilityStates.get(entityId);
  }

  /**
   * Get remaining invincibility time for an entity
   * @param entityId - Entity to check
   * @returns Remaining time in milliseconds, or 0 if not invincible
   */
  getRemainingTime(entityId: EntityId): number {
    const state = this.invincibilityStates.get(entityId);
    return state ? Math.max(0, state.remainingTime) : 0;
  }

  /**
   * Get invincibility progress (0-1) for an entity
   * Useful for visual effects
   * @param entityId - Entity to check
   * @returns Progress from 0 (just started) to 1 (about to end)
   */
  getInvincibilityProgress(entityId: EntityId): number {
    const state = this.invincibilityStates.get(entityId);
    if (!state || state.totalDuration === 0) return 0;
    return 1 - state.remainingTime / state.totalDuration;
  }

  /**
   * Check if entity should be visible (for flashing effect)
   * @param entityId - Entity to check
   * @returns true if entity should be rendered visible
   */
  shouldBeVisible(entityId: EntityId): boolean {
    const state = this.invincibilityStates.get(entityId);
    return state ? state.isVisible : true;
  }

  /**
   * Cancel invincibility for an entity
   * @param world - ECS World
   * @param entityId - Entity to cancel I-frames for
   */
  cancelInvincibility(world: World, entityId: EntityId): void {
    this.invincibilityStates.delete(entityId);

    const entity = world.getEntity(entityId);
    if (entity) {
      const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (health) {
        const updatedHealth: HealthComponent = {
          ...health,
          invincibilityFrames: 0,
        };
        entity.addComponent(updatedHealth);
      }
    }
  }

  /**
   * Get all entities with active invincibility
   * @returns Array of entity IDs with active I-frames
   */
  getInvincibleEntities(): EntityId[] {
    return Array.from(this.invincibilityStates.keys()).filter((entityId) => {
      const state = this.invincibilityStates.get(entityId);
      return state && state.remainingTime > 0;
    });
  }

  /**
   * Clear all invincibility states
   * @param world - ECS World
   */
  clear(world: World): void {
    for (const entityId of this.invincibilityStates.keys()) {
      const entity = world.getEntity(entityId);
      if (entity) {
        const health = entity.getComponent<HealthComponent>(
          ComponentTypes.HEALTH
        );
        if (health) {
          const updatedHealth: HealthComponent = {
            ...health,
            invincibilityFrames: 0,
          };
          entity.addComponent(updatedHealth);
        }
      }
    }
    this.invincibilityStates.clear();
  }

  /**
   * Reset the system
   * @param world - ECS World
   */
  reset(world: World): void {
    this.clear(world);
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a new InvincibilitySystem instance
 * @returns InvincibilitySystem instance
 */
export function createInvincibilitySystem(): InvincibilitySystem {
  return new InvincibilitySystem();
}
