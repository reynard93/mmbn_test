/**
 * Status Effect Component
 *
 * Tracks active status effects on an entity.
 * Used for conditions like paralysis, freeze, blind, etc.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Status Effect Component
// ============================================================================

/**
 * Status effect types
 */
export type StatusEffect =
  | "paralyzed"
  | "frozen"
  | "blinded"
  | "burned"
  | "poisoned"
  | "asleep"
  | "confused"
  | "slowed"
  | "stunned"
  | "weakened"
  | "shielded"
  | "charged";

/**
 * Status effect with duration information
 */
export interface ActiveStatusEffect {
  /** Type of status effect */
  effect: StatusEffect;
  /** Frames remaining (0 = expired) */
  framesRemaining: number;
  /** Total duration in frames */
  totalFrames: number;
  /** Intensity level (1 = normal, 2 = strong, etc.) */
  intensity: number;
}

/**
 * Status effect component interface
 */
export interface StatusEffectComponent extends Component {
  readonly type: typeof ComponentTypes.STATUS_EFFECT;
  /** Map of active status effects */
  effects: Map<StatusEffect, ActiveStatusEffect>;
}

/**
 * Create an empty status effect component
 * @returns Status effect component
 */
export function createStatusEffectComponent(): StatusEffectComponent {
  return {
    type: ComponentTypes.STATUS_EFFECT,
    effects: new Map(),
  };
}

/**
 * Add a status effect to an entity
 * @param component - Status effect component
 * @param effect - Status effect type
 * @param durationFrames - Duration in frames
 * @param intensity - Effect intensity (default 1)
 * @returns Updated status effect component
 */
export function addStatusEffect(
  component: StatusEffectComponent,
  effect: StatusEffect,
  durationFrames: number,
  intensity: number = 1
): StatusEffectComponent {
  const newEffects = new Map(component.effects);
  newEffects.set(effect, {
    effect,
    framesRemaining: durationFrames,
    totalFrames: durationFrames,
    intensity,
  });
  return {
    ...component,
    effects: newEffects,
  };
}

/**
 * Remove a status effect from an entity
 * @param component - Status effect component
 * @param effect - Status effect type to remove
 * @returns Updated status effect component
 */
export function removeStatusEffect(
  component: StatusEffectComponent,
  effect: StatusEffect
): StatusEffectComponent {
  const newEffects = new Map(component.effects);
  newEffects.delete(effect);
  return {
    ...component,
    effects: newEffects,
  };
}

/**
 * Update status effect durations (call once per frame)
 * @param component - Status effect component
 * @param frameCount - Number of frames to decrement (default 1)
 * @returns Updated status effect component
 */
export function updateStatusEffects(
  component: StatusEffectComponent,
  frameCount: number = 1
): StatusEffectComponent {
  const newEffects = new Map<StatusEffect, ActiveStatusEffect>();

  for (const [key, effect] of component.effects) {
    const newFramesRemaining = effect.framesRemaining - frameCount;
    if (newFramesRemaining > 0) {
      newEffects.set(key, {
        ...effect,
        framesRemaining: newFramesRemaining,
      });
    }
  }

  return {
    ...component,
    effects: newEffects,
  };
}

/**
 * Check if entity has a specific status effect
 * @param component - Status effect component
 * @param effect - Status effect type to check
 * @returns true if entity has the effect
 */
export function hasStatusEffect(
  component: StatusEffectComponent,
  effect: StatusEffect
): boolean {
  const activeEffect = component.effects.get(effect);
  return activeEffect !== undefined && activeEffect.framesRemaining > 0;
}

/**
 * Get a specific status effect
 * @param component - Status effect component
 * @param effect - Status effect type to get
 * @returns Active status effect or undefined
 */
export function getStatusEffect(
  component: StatusEffectComponent,
  effect: StatusEffect
): ActiveStatusEffect | undefined {
  return component.effects.get(effect);
}

/**
 * Check if entity is affected by any status effects
 * @param component - Status effect component
 * @returns true if entity has any active effects
 */
export function hasAnyStatusEffect(
  component: StatusEffectComponent
): boolean {
  return component.effects.size > 0;
}

/**
 * Get all active status effects as an array
 * @param component - Status effect component
 * @returns Array of active status effects
 */
export function getActiveStatusEffects(
  component: StatusEffectComponent
): ActiveStatusEffect[] {
  return Array.from(component.effects.values()).filter(
    (effect) => effect.framesRemaining > 0
  );
}

/**
 * Clear all status effects
 * @param component - Status effect component
 * @returns Updated status effect component
 */
export function clearAllStatusEffects(
  component: StatusEffectComponent
): StatusEffectComponent {
  return {
    ...component,
    effects: new Map(),
  };
}

/**
 * Check if entity is paralyzed (cannot act)
 * @param component - Status effect component
 * @returns true if paralyzed
 */
export function isParalyzed(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "paralyzed");
}

/**
 * Check if entity is frozen (cannot move or act)
 * @param component - Status effect component
 * @returns true if frozen
 */
export function isFrozen(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "frozen");
}

/**
 * Check if entity is blinded (reduced accuracy)
 * @param component - Status effect component
 * @returns true if blinded
 */
export function isBlinded(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "blinded");
}

/**
 * Check if entity is asleep (cannot act, wakes on damage)
 * @param component - Status effect component
 * @returns true if asleep
 */
export function isAsleep(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "asleep");
}

/**
 * Check if entity is slowed (reduced speed)
 * @param component - Status effect component
 * @returns true if slowed
 */
export function isSlowed(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "slowed");
}

/**
 * Check if entity is stunned (cannot act briefly)
 * @param component - Status effect component
 * @returns true if stunned
 */
export function isStunned(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "stunned");
}

/**
 * Check if entity is shielded (damage reduction)
 * @param component - Status effect component
 * @returns true if shielded
 */
export function isShielded(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "shielded");
}

/**
 * Check if entity is charged (next attack enhanced)
 * @param component - Status effect component
 * @returns true if charged
 */
export function isCharged(component: StatusEffectComponent): boolean {
  return hasStatusEffect(component, "charged");
}

/**
 * Type guard for status effect component
 */
export function isStatusEffectComponent(
  component: Component
): component is StatusEffectComponent {
  return component.type === ComponentTypes.STATUS_EFFECT;
}
