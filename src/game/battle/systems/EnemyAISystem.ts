/**
 * EnemyAISystem - Updates enemy AI behaviors during execution phase
 *
 * Responsibilities:
 * - Iterate through all enemies with AI components
 * - Update their AI behavior state each frame
 * - Execute AI decisions (movement, attacks)
 */

import { BaseSystem } from "../../ecs/System";
import { ComponentTypes } from "../../ecs/types";
import type { IEntity } from "../../ecs";
import type { Entity } from "../../ecs/Entity";
import type { World } from "../../ecs/World";
import type { BattleGrid } from "../BattleGrid";
import { BaseEnemyAI, createAIBehavior } from "../../enemies";
import type { AIComponent } from "../../ecs/components/AIComponent";
import type { TeamComponent } from "../../ecs/components/TeamComponent";
import type { HealthComponent } from "../../ecs/components/HealthComponent";
import type { EntityId } from "../../ecs/types";

// ============================================================================
// EnemyAISystem Implementation
// ============================================================================

/**
 * EnemyAISystem handles AI updates for all enemy entities
 */
export class EnemyAISystem extends BaseSystem {
  private readonly world: World;
  private readonly grid: BattleGrid;

  /** System name */
  public readonly name = "EnemyAISystem";

  /** Component types this system requires */
  public readonly requiredComponents = [ComponentTypes.AI, ComponentTypes.TEAM, ComponentTypes.POSITION];

  /** System priority (lower = runs first) */
  public readonly priority = 50;

  /** Cache of AI behavior instances by entity ID */
  private aiBehaviors: Map<EntityId, BaseEnemyAI> = new Map();

  constructor(world: World, grid: BattleGrid) {
    super();
    this.world = world;
    this.grid = grid;
  }

  /**
   * Initialize the system
   */
  init(): void {}

  /**
   * Update all enemy AI behaviors
   */
  update(entities: Map<EntityId, IEntity>, delta: number): void {
    // Iterate through all entities with AI component
    for (const [entityId, entity] of entities.entries()) {
      // Skip inactive entities
      if (!entity.isActive) continue;

      // Get AI component
      const aiComponent = entity.getComponent<AIComponent>(ComponentTypes.AI);
      if (!aiComponent) continue;

      // Skip non-enemy teams
      const teamComponent = entity.getComponent<TeamComponent>(ComponentTypes.TEAM);
      if (teamComponent?.team !== "enemy") continue;

      // Skip dead entities
      const healthComponent = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (healthComponent?.isDead) continue;

      // Get or create AI behavior instance
      let aiBehavior = this.aiBehaviors.get(entityId);
      if (!aiBehavior) {
        const behaviorName = this.getBehaviorName(aiComponent);
        const behavior = createAIBehavior(behaviorName);
        if (behavior instanceof BaseEnemyAI) {
          aiBehavior = behavior;
          this.aiBehaviors.set(entityId, aiBehavior);
        }
      }

      if (aiBehavior) {
        aiBehavior.update(entity as Entity, this.world, this.grid, delta);
      }
    }
  }

  /**
   * Resolve registered AI behavior name for an entity.
   * Prefers explicit stateData.aiType, falls back to component pattern.
   */
  private getBehaviorName(aiComponent: AIComponent): string {
    const aiType = aiComponent.stateData["aiType"];
    if (typeof aiType === "string" && aiType.length > 0) {
      return aiType;
    }
    return aiComponent.pattern;
  }

  /**
   * Clean up when system is destroyed
   */
  destroy(): void {
    this.aiBehaviors.clear();
  }

  /**
   * Reset AI state for all enemies (e.g., when restarting battle)
   */
  reset(): void {
    for (const behavior of this.aiBehaviors.values()) {
      behavior.reset();
    }
  }

  /**
   * Remove AI behavior for a specific entity
   */
  removeEntity(entityId: EntityId): void {
    this.aiBehaviors.delete(entityId);
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new EnemyAISystem instance
 */
export function createEnemyAISystem(world: World, grid: BattleGrid): EnemyAISystem {
  return new EnemyAISystem(world, grid);
}
