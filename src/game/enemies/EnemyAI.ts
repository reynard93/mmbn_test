/**
 * EnemyAI - Base enemy AI system
 * Based on MECHANICS.md Section 5 & 11
 */

import type { World } from "../ecs/World";
import type { Entity } from "../ecs/Entity";
import type { BattleGrid } from "../battle/BattleGrid";
import type { EntityId } from "../ecs/types";
import type { GridPosition } from "@/types/battle";
import { ComponentTypes } from "../ecs/types";
import type { PositionComponent } from "../ecs/components/PositionComponent";
import type { HealthComponent } from "../ecs/components/HealthComponent";
import type { TeamComponent } from "../ecs/components/TeamComponent";
import type { AIComponent, AIState } from "../ecs/components/AIComponent";

// ============================================================================
// Types
// ============================================================================

/**
 * AI action types
 */
export type AIAction = "move" | "attack" | "wait" | "special";

/**
 * Movement direction
 */
export type MoveDirection = "up" | "down" | "left" | "right";

/**
 * AI decision result
 */
export interface AIDecision {
  /** Action to take */
  action: AIAction;
  /** Target position for movement */
  moveTarget?: GridPosition;
  /** Target entity for attacks */
  attackTarget?: EntityId;
  /** Direction for movement */
  direction?: MoveDirection;
}

/**
 * AI behavior interface
 */
export interface AIBehavior {
  /** Behavior name */
  readonly name: string;

  /**
   * Update the AI state
   * @param entity - The entity this AI controls
   * @param world - ECS world
   * @param grid - Battle grid
   * @param delta - Time elapsed in ms
   */
  update(entity: Entity, world: World, grid: BattleGrid, delta: number): void;

  /**
   * Get the next action to perform
   * @param entity - The entity this AI controls
   * @param world - ECS world
   * @param grid - Battle grid
   * @returns AI decision
   */
  getNextAction(entity: Entity, world: World, grid: BattleGrid): AIDecision;

  /**
   * Select a target entity
   * @param entity - The entity this AI controls
   * @param world - ECS world
   * @param grid - Battle grid
   * @returns Target entity ID or null
   */
  selectTarget(entity: Entity, world: World, grid: BattleGrid): EntityId | null;

  /**
   * Execute the attack pattern
   * @param entity - The entity this AI controls
   * @param world - ECS world
   * @param grid - Battle grid
   */
  attackPattern(entity: Entity, world: World, grid: BattleGrid): void;
}

// ============================================================================
// Base Enemy AI
// ============================================================================

/**
 * Base class for enemy AI behaviors
 * Provides common functionality for all enemy types
 */
export abstract class BaseEnemyAI implements AIBehavior {
  /** Behavior name */
  abstract readonly name: string;

  /** Current AI state */
  protected state: AIState = "idle";

  /** Cooldown timer in ms */
  protected cooldown: number = 0;

  /** Current target entity */
  protected target: EntityId | null = null;

  /** Base cooldown between actions in ms */
  protected baseCooldown: number = 1000;

  /** Attack cooldown in ms */
  protected attackCooldown: number = 2000;

  /** Movement speed (panels per second) */
  protected moveSpeed: number = 1;

  /**
   * Update the AI state
   */
  update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Update cooldown
    if (this.cooldown > 0) {
      this.cooldown -= delta;
    }

    // Get AI component
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (!ai) return;

    // Sync state with component
    this.state = ai.state;

    // Execute state-specific logic
    switch (this.state) {
      case "idle":
        this.onIdle(entity, world, grid, delta);
        break;
      case "moving":
        this.onMoving(entity, world, grid, delta);
        break;
      case "attacking":
        this.onAttacking(entity, world, grid, delta);
        break;
      case "recovering":
        this.onRecovering(entity, world, grid, delta);
        break;
      case "stunned":
        this.onStunned(entity, world, grid, delta);
        break;
    }

    // Update AI component
    ai.state = this.state;
    ai.actionCooldown = this.cooldown;
    ai.targetId = this.target;
  }

  /**
   * Get the next action to perform
   */
  getNextAction(entity: Entity, world: World, grid: BattleGrid): AIDecision {
    // Default: wait if on cooldown
    if (this.cooldown > 0) {
      return { action: "wait" };
    }

    // Find target
    this.target = this.selectTarget(entity, world, grid);

    if (!this.target) {
      return { action: "wait" };
    }

    // Check if in attack range
    if (this.isInAttackRange(entity, world, grid)) {
      return { action: "attack", attackTarget: this.target };
    }

    // Move toward target
    const moveDir = this.getMoveDirection(entity, world, grid);
    if (moveDir) {
      return { action: "move", direction: moveDir };
    }

    return { action: "wait" };
  }

  /**
   * Select a target entity (default: nearest player entity)
   */
  selectTarget(entity: Entity, world: World, grid: BattleGrid): EntityId | null {
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return null;

    // Find all player entities
    const playerEntities = world.getEntitiesWith(ComponentTypes.TEAM, ComponentTypes.POSITION);
    let nearestTarget: EntityId | null = null;
    let nearestDistance = Infinity;

    for (const target of playerEntities) {
      const teamComp = target.getComponent<TeamComponent>(ComponentTypes.TEAM);
      if (!teamComp || teamComp.team !== "player") continue;

      const healthComp = target.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (healthComp?.isDead) continue;

      const targetPos = grid.getEntityPosition(target.id);
      if (!targetPos) continue;

      const distance = Math.abs(targetPos.x - entityPos.x) + Math.abs(targetPos.y - entityPos.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestTarget = target.id;
      }
    }

    return nearestTarget;
  }

  /**
   * Execute the attack pattern (to be overridden by subclasses)
   */
  abstract attackPattern(entity: Entity, world: World, grid: BattleGrid): void;

  // ==========================================================================
  // State Handlers (can be overridden)
  // ==========================================================================

  protected onIdle(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Default: transition to deciding next action
    if (this.cooldown <= 0) {
      const decision = this.getNextAction(entity, world, grid);
      this.executeDecision(entity, world, grid, decision);
    }
  }

  protected onMoving(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Movement is handled by the movement system
    // Transition back to idle after move completes
    this.state = "idle";
    this.cooldown = this.baseCooldown;
  }

  protected onAttacking(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Execute attack pattern
    this.attackPattern(entity, world, grid);
    this.state = "recovering";
    this.cooldown = this.attackCooldown;
  }

  protected onRecovering(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Wait for cooldown
    if (this.cooldown <= 0) {
      this.state = "idle";
    }
  }

  protected onStunned(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Wait for stun to wear off
    if (this.cooldown <= 0) {
      this.state = "idle";
    }
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Execute an AI decision
   */
  protected executeDecision(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    decision: AIDecision
  ): void {
    switch (decision.action) {
      case "move":
        if (decision.direction) {
          this.executeMove(entity, grid, decision.direction);
          this.state = "moving";
        }
        break;
      case "attack":
        this.state = "attacking";
        break;
      case "wait":
        // Do nothing
        break;
    }
  }

  /**
   * Execute a movement
   */
  protected executeMove(entity: Entity, grid: BattleGrid, direction: MoveDirection): boolean {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos) return false;

    let newX = pos.x;
    let newY = pos.y;

    switch (direction) {
      case "up":
        newY--;
        break;
      case "down":
        newY++;
        break;
      case "left":
        newX--;
        break;
      case "right":
        newX++;
        break;
    }

    // Check if valid move (stay on enemy side: columns 3-5)
    if (!grid.isValidPosition(newX, newY)) return false;
    if (newX < 3) return false; // Don't move to player side

    // Check if panel is passable
    const panel = grid.getPanel(newX, newY);
    if (!panel || panel.type === "Hole") return false;

    // Check if occupied
    if (grid.getEntityAt(newX, newY)) return false;

    // Execute move
    return grid.moveEntity(entity.id, newX, newY);
  }

  /**
   * Get entity's grid position
   */
  protected getEntityPosition(entity: Entity, grid: BattleGrid): GridPosition | null {
    return grid.getEntityPosition(entity.id);
  }

  /**
   * Check if target is in attack range
   */
  protected isInAttackRange(entity: Entity, world: World, grid: BattleGrid): boolean {
    if (!this.target) return false;

    const entityPos = this.getEntityPosition(entity, grid);
    const targetPos = grid.getEntityPosition(this.target);

    if (!entityPos || !targetPos) return false;

    // Default: same row, any distance
    return entityPos.y === targetPos.y;
  }

  /**
   * Get direction to move toward target
   */
  protected getMoveDirection(
    entity: Entity,
    world: World,
    grid: BattleGrid
  ): MoveDirection | null {
    if (!this.target) return null;

    const entityPos = this.getEntityPosition(entity, grid);
    const targetPos = grid.getEntityPosition(this.target);

    if (!entityPos || !targetPos) return null;

    // Prioritize vertical alignment for row-based attacks
    if (entityPos.y < targetPos.y) return "down";
    if (entityPos.y > targetPos.y) return "up";

    // Then horizontal movement (toward player side)
    if (entityPos.x > targetPos.x) return "left";

    return null;
  }

  /**
   * Set the AI to stunned state
   */
  stun(duration: number): void {
    this.state = "stunned";
    this.cooldown = duration;
  }

  /**
   * Reset the AI state
   */
  reset(): void {
    this.state = "idle";
    this.cooldown = 0;
    this.target = null;
  }
}

// ============================================================================
// AI Factory
// ============================================================================

/** Registry of AI behaviors by name */
const aiBehaviorRegistry: Map<string, new () => AIBehavior> = new Map();

/**
 * Register an AI behavior class
 */
export function registerAIBehavior(name: string, behaviorClass: new () => AIBehavior): void {
  aiBehaviorRegistry.set(name.toLowerCase(), behaviorClass);
}

/**
 * Create an AI behavior instance by name
 */
export function createAIBehavior(name: string): AIBehavior | null {
  const BehaviorClass = aiBehaviorRegistry.get(name.toLowerCase());
  if (!BehaviorClass) return null;
  return new BehaviorClass();
}

/**
 * Get all registered AI behavior names
 */
export function getRegisteredAIBehaviors(): string[] {
  return Array.from(aiBehaviorRegistry.keys());
}
