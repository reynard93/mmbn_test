/**
 * SwordyAI - Swordy enemy behavior
 * Based on MECHANICS.md enemy patterns
 *
 * Swordy Pattern:
 * - Teleport to tile in front of player
 * - WideSword slash (hits 3 panels)
 * - Teleport back to original position
 */

import type { Entity } from "../../ecs/Entity";
import type { World } from "../../ecs/World";
import type { BattleGrid } from "../../battle/BattleGrid";
import type { GridPosition } from "@/types/battle";
import { BaseEnemyAI, type AIDecision, registerAIBehavior } from "../EnemyAI";
import { ComponentTypes } from "../../ecs/types";
import type { HealthComponent } from "../../ecs/components/HealthComponent";
import type { AIComponent } from "../../ecs/components/AIComponent";

// ============================================================================
// Swordy AI State
// ============================================================================

/**
 * Swordy-specific states
 */
type SwordyState = "idle" | "teleporting_in" | "attacking" | "teleporting_out" | "cooldown";

// ============================================================================
// SwordyAI
// ============================================================================

/**
 * SwordyAI - Teleporting sword enemy
 *
 * Behavior cycle:
 * 1. Wait for opportunity (player in range)
 * 2. Teleport to panel in front of player
 * 3. Execute WideSword attack (3 vertical panels)
 * 4. Teleport back to original position
 * 5. Cooldown before next attack
 */
export class SwordyAI extends BaseEnemyAI {
  readonly name = "Swordy";

  /** Current swordy-specific state */
  private swordyState: SwordyState = "idle";

  /** Time spent in current state (ms) */
  private stateTimer: number = 0;

  /** Original position before teleport */
  private originalPosition: GridPosition | null = null;

  /** Attack position (in front of player) */
  private attackPosition: GridPosition | null = null;

  /** Sword damage */
  private swordDamage: number = 100;

  /** Teleport animation duration (ms) */
  private teleportDuration: number = 200;

  /** Attack animation duration (ms) */
  private attackDuration: number = 300;

  /** Cooldown between attacks (ms) */
  private attackCooldownTime: number = 3000;

  /** Range at which Swordy will attack (panels) */
  private attackRange: number = 4;

  constructor() {
    super();
    this.baseCooldown = 1000;
    this.attackCooldown = this.attackCooldownTime;
    this.moveSpeed = 0; // Swordys teleport, don't walk
  }

  /**
   * Update the Swordy AI
   */
  override update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    this.stateTimer += delta;

    // Update cooldown
    if (this.cooldown > 0) {
      this.cooldown -= delta;
    }

    // Get AI component for state data
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.stateData["swordyState"] = this.swordyState;
      ai.stateData["originalPosition"] = this.originalPosition;
      ai.stateData["attackPosition"] = this.attackPosition;
    }

    // State machine
    switch (this.swordyState) {
      case "idle":
        this.onIdleState(entity, world, grid, delta);
        break;
      case "teleporting_in":
        this.onTeleportingIn(entity, world, grid, delta);
        break;
      case "attacking":
        this.onAttackingState(entity, world, grid, delta);
        break;
      case "teleporting_out":
        this.onTeleportingOut(entity, world, grid, delta);
        break;
      case "cooldown":
        this.onCooldownState(entity, world, grid, delta);
        break;
    }
  }

  /**
   * Idle state - waiting for attack opportunity
   */
  private onIdleState(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (this.cooldown > 0) return;

    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return;

    // Find target
    this.target = this.selectTarget(entity, world, grid);
    if (!this.target) return;

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return;

    // Check if target is within attack range
    const distance = Math.abs(targetPos.x - entityPos.x) + Math.abs(targetPos.y - entityPos.y);
    if (distance <= this.attackRange) {
      // Calculate attack position (one panel to the right of player)
      const attackX = targetPos.x + 1;
      const attackY = targetPos.y;

      // Check if attack position is valid and on enemy side
      if (grid.isValidPosition(attackX, attackY) && attackX >= 3) {
        const panel = grid.getPanel(attackX, attackY);
        if (panel && panel.type !== "Hole" && !grid.getEntityAt(attackX, attackY)) {
          // Save original position and start teleport
          this.originalPosition = { ...entityPos };
          this.attackPosition = { x: attackX, y: attackY };
          this.transitionTo("teleporting_in");
        }
      }
    }
  }

  /**
   * Teleporting in - moving to attack position
   */
  private onTeleportingIn(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // On first frame, execute teleport
    if (this.stateTimer < delta * 2 && this.attackPosition) {
      grid.moveEntity(entity.id, this.attackPosition.x, this.attackPosition.y);
    }

    // After teleport duration, attack
    if (this.stateTimer >= this.teleportDuration) {
      this.transitionTo("attacking");
    }
  }

  /**
   * Attacking state - executing WideSword
   */
  private onAttackingState(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Execute attack on first frame
    if (this.stateTimer < delta * 2) {
      this.attackPattern(entity, world, grid);
    }

    // After attack duration, teleport out
    if (this.stateTimer >= this.attackDuration) {
      this.transitionTo("teleporting_out");
    }
  }

  /**
   * Teleporting out - returning to original position
   */
  private onTeleportingOut(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // On first frame, teleport back
    if (this.stateTimer < delta * 2 && this.originalPosition) {
      // Check if original position is still valid
      const panel = grid.getPanel(this.originalPosition.x, this.originalPosition.y);
      if (panel && panel.type !== "Hole" && !grid.getEntityAt(this.originalPosition.x, this.originalPosition.y)) {
        grid.moveEntity(entity.id, this.originalPosition.x, this.originalPosition.y);
      }
    }

    // After teleport duration, go to cooldown
    if (this.stateTimer >= this.teleportDuration) {
      this.transitionTo("cooldown");
    }
  }

  /**
   * Cooldown state - waiting before next attack
   */
  private onCooldownState(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (this.stateTimer >= this.attackCooldownTime) {
      this.transitionTo("idle");
      this.cooldown = 0;
    }
  }

  /**
   * Transition to a new state
   */
  private transitionTo(newState: SwordyState): void {
    this.swordyState = newState;
    this.stateTimer = 0;
  }

  /**
   * Get next action - Swordys use state machine
   */
  override getNextAction(entity: Entity, world: World, grid: BattleGrid): AIDecision {
    // Swordys don't make decisions the normal way
    return { action: "wait" };
  }

  /**
   * Attack pattern - WideSword (3 vertical panels)
   */
  override attackPattern(entity: Entity, world: World, grid: BattleGrid): void {
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return;

    // WideSword hits the column to the left (toward player)
    const targetX = entityPos.x - 1;

    // Hit all 3 rows in that column
    for (let y = 0; y < 3; y++) {
      if (!grid.isValidPosition(targetX, y)) continue;

      const targetEntityId = grid.getEntityAt(targetX, y);
      if (!targetEntityId) continue;

      const targetEntity = world.getEntity(targetEntityId);
      if (!targetEntity) continue;

      const health = targetEntity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (!health || health.isDead) continue;

      // Apply damage
      if (health.invincibilityFrames <= 0) {
        health.current = Math.max(0, health.current - this.swordDamage);
        health.isDead = health.current <= 0;
        health.invincibilityFrames = 60; // Brief invincibility after hit
      }
    }
  }

  /**
   * Check if in attack range
   */
  override isInAttackRange(entity: Entity, world: World, grid: BattleGrid): boolean {
    if (!this.target) return false;

    const entityPos = this.getEntityPosition(entity, grid);
    const targetPos = grid.getEntityPosition(this.target);

    if (!entityPos || !targetPos) return false;

    const distance = Math.abs(targetPos.x - entityPos.x) + Math.abs(targetPos.y - entityPos.y);
    return distance <= this.attackRange;
  }

  /**
   * Swordys don't walk - they teleport
   */
  override getMoveDirection(): null {
    return null;
  }

  /**
   * Get current Swordy state
   */
  getSwordyState(): SwordyState {
    return this.swordyState;
  }

  /**
   * Check if currently teleporting
   */
  isTeleporting(): boolean {
    return this.swordyState === "teleporting_in" || this.swordyState === "teleporting_out";
  }

  /**
   * Reset the AI
   */
  override reset(): void {
    super.reset();
    this.swordyState = "idle";
    this.stateTimer = 0;
    this.originalPosition = null;
    this.attackPosition = null;
  }
}

// Register the AI behavior
registerAIBehavior("swordy", SwordyAI);
registerAIBehavior("swordin", SwordyAI); // Alias for Swordin variant
