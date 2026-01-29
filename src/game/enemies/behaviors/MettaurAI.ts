/**
 * MettaurAI - Mettaur (Metool) enemy behavior
 * Based on MECHANICS.md Section 11.1
 *
 * Mettaur Pattern:
 * - Stay in place
 * - Hide in helmet (invincible)
 * - Pop up and attack with shockwave
 * - Hide again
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
// Mettaur AI State
// ============================================================================

/**
 * Mettaur-specific states
 */
type MettaurState = "hiding" | "peeking" | "attacking" | "recovering";

// ============================================================================
// MettaurAI
// ============================================================================

/**
 * MettaurAI - Classic Mettaur behavior
 *
 * Behavior cycle:
 * 1. Hide in helmet (invincible, 2-3 seconds)
 * 2. Peek out briefly (vulnerable)
 * 3. Attack with shockwave down the row
 * 4. Return to hiding
 */
export class MettaurAI extends BaseEnemyAI {
  readonly name = "Mettaur";

  /** Whether currently hiding in helmet */
  private hiding: boolean = true;

  /** Time spent in current state (ms) */
  private stateTimer: number = 0;

  /** Duration to hide before attacking (ms) */
  private hideDuration: number = 2000;

  /** Duration of peek before attack (ms) */
  private peekDuration: number = 500;

  /** Duration of attack animation (ms) */
  private attackDuration: number = 300;

  /** Recovery time after attack (ms) */
  private recoveryDuration: number = 500;

  /** Current mettaur-specific state */
  private mettaurState: MettaurState = "hiding";

  /** Shockwave damage */
  private shockwaveDamage: number = 40;

  constructor() {
    super();
    this.baseCooldown = 500;
    this.attackCooldown = 3000;
    this.moveSpeed = 0; // Mettaurs don't move
  }

  /**
   * Update the Mettaur AI
   */
  override update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    this.stateTimer += delta;

    // Get AI component for state data
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      // Store mettaur state in stateData
      ai.stateData["mettaurState"] = this.mettaurState;
      ai.stateData["hiding"] = this.hiding;
    }

    // State machine
    switch (this.mettaurState) {
      case "hiding":
        this.onHiding(entity, world, grid, delta);
        break;
      case "peeking":
        this.onPeeking(entity, world, grid, delta);
        break;
      case "attacking":
        this.onAttackingState(entity, world, grid, delta);
        break;
      case "recovering":
        this.onRecoveringState(entity, world, grid, delta);
        break;
    }
  }

  /**
   * Hiding state - invincible, waiting to attack
   */
  private onHiding(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    this.hiding = true;

    // Make entity invincible while hiding
    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (health) {
      health.invincibilityFrames = 999; // Effectively invincible
    }

    // Check if player is in same row
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return;

    this.target = this.selectTarget(entity, world, grid);
    const targetPos = this.target ? grid.getEntityPosition(this.target) : null;

    // If player in same row and hide duration elapsed, start peeking
    if (targetPos && targetPos.y === entityPos.y && this.stateTimer >= this.hideDuration) {
      this.transitionTo("peeking");
    }
  }

  /**
   * Peeking state - vulnerable, about to attack
   */
  private onPeeking(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    this.hiding = false;

    // Remove invincibility
    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (health) {
      health.invincibilityFrames = 0;
    }

    // After peek duration, attack
    if (this.stateTimer >= this.peekDuration) {
      this.transitionTo("attacking");
    }
  }

  /**
   * Attacking state - executing shockwave
   */
  private onAttackingState(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Execute attack on first frame of this state
    if (this.stateTimer < delta * 2) {
      this.attackPattern(entity, world, grid);
    }

    // After attack duration, recover
    if (this.stateTimer >= this.attackDuration) {
      this.transitionTo("recovering");
    }
  }

  /**
   * Recovering state - brief pause before hiding again
   */
  private onRecoveringState(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // After recovery, go back to hiding
    if (this.stateTimer >= this.recoveryDuration) {
      this.transitionTo("hiding");
    }
  }

  /**
   * Transition to a new state
   */
  private transitionTo(newState: MettaurState): void {
    this.mettaurState = newState;
    this.stateTimer = 0;
  }

  /**
   * Get next action - Mettaurs don't move, only attack
   */
  override getNextAction(entity: Entity, world: World, grid: BattleGrid): AIDecision {
    // Mettaurs don't make decisions the normal way
    // Their behavior is entirely state-driven
    return { action: "wait" };
  }

  /**
   * Attack pattern - send shockwave across row
   */
  override attackPattern(entity: Entity, world: World, grid: BattleGrid): void {
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return;

    // Shockwave travels left (toward player side)
    const targets: GridPosition[] = [];
    for (let x = entityPos.x - 1; x >= 0; x--) {
      if (grid.isValidPosition(x, entityPos.y)) {
        targets.push({ x, y: entityPos.y });
      }
    }

    // Apply damage to entities in path
    for (const target of targets) {
      const targetEntityId = grid.getEntityAt(target.x, target.y);
      if (!targetEntityId) continue;

      const targetEntity = world.getEntity(targetEntityId);
      if (!targetEntity) continue;

      const health = targetEntity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (!health || health.isDead) continue;

      // Apply damage
      if (health.invincibilityFrames <= 0) {
        health.current = Math.max(0, health.current - this.shockwaveDamage);
        health.isDead = health.current <= 0;
        health.invincibilityFrames = 60; // Brief invincibility after hit
      }
    }
  }

  /**
   * Check if in attack range - Mettaurs attack when player is in same row
   */
  override isInAttackRange(entity: Entity, world: World, grid: BattleGrid): boolean {
    if (!this.target) return false;

    const entityPos = this.getEntityPosition(entity, grid);
    const targetPos = grid.getEntityPosition(this.target);

    if (!entityPos || !targetPos) return false;

    return entityPos.y === targetPos.y;
  }

  /**
   * Check if Mettaur is currently hiding (invincible)
   */
  isHiding(): boolean {
    return this.hiding;
  }

  /**
   * Get current Mettaur state
   */
  getMettaurState(): MettaurState {
    return this.mettaurState;
  }

  /**
   * Reset the AI
   */
  override reset(): void {
    super.reset();
    this.hiding = true;
    this.stateTimer = 0;
    this.mettaurState = "hiding";
  }
}

// Register the AI behavior
registerAIBehavior("mettaur", MettaurAI);
registerAIBehavior("metool", MettaurAI); // Alias
