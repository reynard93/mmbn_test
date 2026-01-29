/**
 * Status Effect System
 *
 * Updates status effect durations each frame and applies effect consequences.
 * Processes entities with StatusEffectComponent.
 */

import type { System, IEntity } from "../../ecs/types";
import { ComponentTypes } from "../../ecs/types";
import type { StatusEffectComponent, StatusEffect } from "../../ecs/components/StatusEffectComponent";
import {
  updateStatusEffects,
  hasStatusEffect,
  isParalyzed,
  isFrozen,
  isBlinded,
  isAsleep,
  isSlowed,
  isStunned,
  isShielded,
  isCharged,
} from "../../ecs/components/StatusEffectComponent";

/**
 * Status Effect System
 * Manages status effect lifecycle and applies consequences
 */
export const StatusEffectSystem: System = {
  name: "StatusEffectSystem",
  requiredComponents: [ComponentTypes.STATUS_EFFECT],
  priority: 50,

  /**
   * Update all entity status effects each frame
   * @param entities - Map of all entities in the world
   * @param delta - Time elapsed since last frame (ms)
   */
  update(entities: Map<string, IEntity>, delta: number): void {
    // Convert delta ms to frames (60 fps = ~16.67ms per frame)
    const framesElapsed = delta / (1000 / 60);

    for (const entity of entities.values()) {
      if (!entity.isActive) continue;

      const statusComponent = entity.getComponent<StatusEffectComponent>(ComponentTypes.STATUS_EFFECT);
      if (!statusComponent) continue;

      // Update duration each frame
      const updatedComponent = updateStatusEffects(statusComponent, framesElapsed);

      // Apply effect consequences
      applyStatusConsequences(entity, updatedComponent);

      // Update component if it changed
      if (updatedComponent !== statusComponent) {
        // Note: In a real ECS, you'd update the component in the entity
        // For now, we store the updated version back
        entity.getComponent = function<T>(type: string): T | undefined {
          if (type === ComponentTypes.STATUS_EFFECT) {
            return updatedComponent as T;
          }
          return undefined;
        };
      }
    }
  },
};

/**
 * Apply consequences of status effects to entity behavior
 * @param entity - Entity to check
 * @param component - Status effect component
 */
function applyStatusConsequences(entity: IEntity, component: StatusEffectComponent): void {
  // Store consequences that other systems can check
  const consequences: StatusConsequences = {
    canAct: true,
    canMove: true,
    accuracyModifier: 1.0,
    speedModifier: 1.0,
    damageReduction: 0,
  };

  // Paralyzed: Cannot act or move
  if (isParalyzed(component)) {
    consequences.canAct = false;
    consequences.canMove = false;
  }

  // Frozen: Cannot act or move
  if (isFrozen(component)) {
    consequences.canAct = false;
    consequences.canMove = false;
  }

  // Asleep: Cannot act, wakes on damage
  if (isAsleep(component)) {
    consequences.canAct = false;
    consequences.canMove = false;
  }

  // Stunned: Cannot act briefly
  if (isStunned(component)) {
    consequences.canAct = false;
  }

  // Blinded: Reduced accuracy
  if (isBlinded(component)) {
    consequences.accuracyModifier = 0.5;
  }

  // Slowed: Reduced speed
  if (isSlowed(component)) {
    consequences.speedModifier = 0.5;
  }

  // Shielded: Damage reduction
  if (isShielded(component)) {
    consequences.damageReduction = 0.5;
  }

  // Store consequences on entity for other systems to query
  (entity as unknown as { statusConsequences?: StatusConsequences }).statusConsequences = consequences;
}

/**
 * Status effect consequences for entity behavior
 */
export interface StatusConsequences {
  /** Whether entity can take actions */
  canAct: boolean;
  /** Whether entity can move */
  canMove: boolean;
  /** Accuracy multiplier (1.0 = normal) */
  accuracyModifier: number;
  /** Speed multiplier (1.0 = normal) */
  speedModifier: number;
  /** Damage reduction (0-1.0) */
  damageReduction: number;
}

/**
 * Check if entity can take action considering status effects
 * @param entity - Entity to check
 * @returns true if entity can act
 */
export function entityCanAct(entity: IEntity): boolean {
  const consequences = getStatusConsequences(entity);
  return consequences?.canAct ?? true;
}

/**
 * Check if entity can move considering status effects
 * @param entity - Entity to check
 * @returns true if entity can move
 */
export function entityCanMove(entity: IEntity): boolean {
  const consequences = getStatusConsequences(entity);
  return consequences?.canMove ?? true;
}

/**
 * Get accuracy modifier for entity
 * @param entity - Entity to check
 * @returns Accuracy multiplier
 */
export function getAccuracyModifier(entity: IEntity): number {
  const consequences = getStatusConsequences(entity);
  return consequences?.accuracyModifier ?? 1.0;
}

/**
 * Get speed modifier for entity
 * @param entity - Entity to check
 * @returns Speed multiplier
 */
export function getSpeedModifier(entity: IEntity): number {
  const consequences = getStatusConsequences(entity);
  return consequences?.speedModifier ?? 1.0;
}

/**
 * Get damage reduction for entity
 * @param entity - Entity to check
 * @returns Damage reduction (0-1.0)
 */
export function getDamageReduction(entity: IEntity): number {
  const consequences = getStatusConsequences(entity);
  return consequences?.damageReduction ?? 0;
}

/**
 * Get status consequences from entity
 * @param entity - Entity to check
 * @returns Status consequences or undefined
 */
function getStatusConsequences(entity: IEntity): StatusConsequences | undefined {
  return (entity as unknown as { statusConsequences?: StatusConsequences }).statusConsequences;
}
