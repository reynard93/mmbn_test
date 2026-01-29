/**
 * CanodumbAI - Canodumb enemy behavior
 * Based on MECHANICS.md Section 11.1
 *
 * Canodumb Pattern:
 * - Stay stationary
 * - Fire cannon when player is in same row
 * - 2 second cooldown between shots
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
// CanodumbAI
// ============================================================================

/**
 * CanodumbAI - Stationary cannon enemy
 *
 * Behavior:
 * - Never moves
 * - Fires cannon projectile when player enters same row
 * - 2 second cooldown between shots
 * - Projectile travels straight across the row
 */
export class CanodumbAI extends BaseEnemyAI {
  readonly name = "Canodumb";

  /** Cannon damage */
  private cannonDamage: number = 40;

  /** Time between shots (ms) */
  private shotCooldown: number = 2000;

  /** Time to charge before firing (ms) */
  private chargeTime: number = 500;

  /** Whether currently charging a shot */
  private charging: boolean = false;

  /** Charge timer */
  private chargeTimer: number = 0;

  constructor() {
    super();
    this.baseCooldown = 500;
    this.attackCooldown = this.shotCooldown;
    this.moveSpeed = 0; // Canodumbs don't move
  }

  /**
   * Update the Canodumb AI
   */
  override update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Update cooldown
    if (this.cooldown > 0) {
      this.cooldown -= delta;
    }

    // Update charge timer
    if (this.charging) {
      this.chargeTimer += delta;
      if (this.chargeTimer >= this.chargeTime) {
        // Fire!
        this.attackPattern(entity, world, grid);
        this.charging = false;
        this.chargeTimer = 0;
        this.cooldown = this.shotCooldown;
      }
      return;
    }

    // Check if should start charging
    if (this.cooldown <= 0) {
      const entityPos = this.getEntityPosition(entity, grid);
      if (!entityPos) return;

      // Find target
      this.target = this.selectTarget(entity, world, grid);
      if (!this.target) return;

      const targetPos = grid.getEntityPosition(this.target);
      if (!targetPos) return;

      // If player in same row, start charging
      if (targetPos.y === entityPos.y) {
        this.charging = true;
        this.chargeTimer = 0;

        // Update AI component
        const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
        if (ai) {
          ai.state = "attacking";
          ai.stateData["charging"] = true;
        }
      }
    }
  }

  /**
   * Get next action - Canodumbs don't move
   */
  override getNextAction(entity: Entity, world: World, grid: BattleGrid): AIDecision {
    if (this.cooldown > 0) {
      return { action: "wait" };
    }

    // Check if player in same row
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return { action: "wait" };

    this.target = this.selectTarget(entity, world, grid);
    if (!this.target) return { action: "wait" };

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return { action: "wait" };

    if (targetPos.y === entityPos.y) {
      return { action: "attack", attackTarget: this.target };
    }

    return { action: "wait" };
  }

  /**
   * Attack pattern - fire cannon projectile
   */
  override attackPattern(entity: Entity, world: World, grid: BattleGrid): void {
    const entityPos = this.getEntityPosition(entity, grid);
    if (!entityPos) return;

    // Cannon fires left (toward player side)
    // Find first entity in the row
    for (let x = entityPos.x - 1; x >= 0; x--) {
      const targetEntityId = grid.getEntityAt(x, entityPos.y);
      if (!targetEntityId) continue;

      const targetEntity = world.getEntity(targetEntityId);
      if (!targetEntity) continue;

      const health = targetEntity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
      if (!health || health.isDead) continue;

      // Apply damage (cannon stops at first target)
      if (health.invincibilityFrames <= 0) {
        health.current = Math.max(0, health.current - this.cannonDamage);
        health.isDead = health.current <= 0;
        health.invincibilityFrames = 60; // Brief invincibility after hit
      }

      // Cannon stops at first hit
      break;
    }

    // Update AI component
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.state = "recovering";
      ai.stateData["charging"] = false;
    }
  }

  /**
   * Check if in attack range - same row
   */
  override isInAttackRange(entity: Entity, world: World, grid: BattleGrid): boolean {
    if (!this.target) return false;

    const entityPos = this.getEntityPosition(entity, grid);
    const targetPos = grid.getEntityPosition(this.target);

    if (!entityPos || !targetPos) return false;

    return entityPos.y === targetPos.y;
  }

  /**
   * Canodumbs never move
   */
  override getMoveDirection(): null {
    return null;
  }

  /**
   * Check if currently charging
   */
  isCharging(): boolean {
    return this.charging;
  }

  /**
   * Get charge progress (0-1)
   */
  getChargeProgress(): number {
    if (!this.charging) return 0;
    return Math.min(1, this.chargeTimer / this.chargeTime);
  }

  /**
   * Reset the AI
   */
  override reset(): void {
    super.reset();
    this.charging = false;
    this.chargeTimer = 0;
  }
}

// Register the AI behavior
registerAIBehavior("canodumb", CanodumbAI);
registerAIBehavior("cannon", CanodumbAI); // Alias
