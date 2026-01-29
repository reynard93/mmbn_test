/**
 * BossAI - Base class for boss enemy behavior
 * Based on MECHANICS.md Section 5.2, 11
 * 
 * Bosses have:
 * - Multiple phases based on HP thresholds
 * - Complex attack patterns with wind-up animations
 * - Special abilities that unlock in later phases
 * - More HP and damage than regular viruses
 */

import type { Entity } from "../../ecs/Entity";
import type { World } from "../../ecs/World";
import type { BattleGrid } from "../../battle/BattleGrid";
import type { GridPosition } from "@/types/battle";
import type { EntityId } from "../../ecs/types";
import { BaseEnemyAI, type AIDecision, type MoveDirection } from "../EnemyAI";
import { ComponentTypes } from "../../ecs/types";
import type { HealthComponent } from "../../ecs/components/HealthComponent";
import type { AIComponent } from "../../ecs/components/AIComponent";

// ============================================================================
// Boss Types
// ============================================================================

/**
 * Boss phase configuration
 */
export interface BossPhaseConfig {
  /** HP percentage threshold to enter this phase (1.0 = 100%) */
  hpThreshold: number;
  /** Attack patterns available in this phase */
  attacks: string[];
  /** Time between attacks in ms */
  attackInterval: number;
  /** Movement speed multiplier */
  speedMultiplier: number;
  /** Whether boss has super armor in this phase */
  superArmor: boolean;
  /** Special dialog when entering phase */
  enterDialog?: string;
}

/**
 * Boss attack definition
 */
export interface BossAttack {
  /** Attack name identifier */
  name: string;
  /** Base damage */
  damage: number;
  /** Wind-up time in ms before attack executes */
  windupTime: number;
  /** Recovery time in ms after attack */
  recoveryTime: number;
  /** Cooldown before attack can be used again */
  cooldown: number;
  /** Current cooldown remaining */
  currentCooldown: number;
  /** Attack range type */
  rangeType: "melee" | "ranged" | "area" | "line" | "whole_row" | "multi_panel";
  /** Panels affected (relative to boss or absolute) */
  hitPattern?: GridPosition[];
}

/**
 * Boss state for tracking behavior
 */
export type BossState = 
  | "idle"
  | "moving"
  | "winding_up"
  | "attacking"
  | "recovering"
  | "phase_transition"
  | "stunned"
  | "defeated";

// ============================================================================
// BaseBossAI
// ============================================================================

/**
 * Base class for all boss enemies
 * Provides phase management, attack pattern execution, and state machine
 */
export abstract class BaseBossAI extends BaseEnemyAI {
  /** Boss phases configuration */
  protected abstract readonly phases: BossPhaseConfig[];
  
  /** Boss attacks definition */
  protected abstract readonly attacks: Map<string, BossAttack>;
  
  /** Maximum HP for phase calculations */
  protected abstract readonly maxHP: number;
  
  /** Current boss state */
  protected bossState: BossState = "idle";
  
  /** Current phase index */
  protected currentPhase: number = 0;
  
  /** Timer for current state */
  protected stateTimer: number = 0;
  
  /** Current attack being executed */
  protected currentAttack: BossAttack | null = null;
  
  /** Attack queue for combo patterns */
  protected attackQueue: string[] = [];
  
  /** Time since last attack */
  protected timeSinceLastAttack: number = 0;
  
  /** Whether phase transition is happening */
  protected isTransitioning: boolean = false;

  /** Super armor - prevents flinching */
  protected hasSuperArmor: boolean = false;

  constructor() {
    super();
    this.baseCooldown = 500;
    this.attackCooldown = 1500;
  }

  /**
   * Implement base class abstract method - bosses use executeAttack instead
   */
  override attackPattern(entity: Entity, world: World, grid: BattleGrid): void {
    // Bosses use their own attack system via executeAttack
    // This is called from the base class state machine but we override the flow
    if (this.currentAttack) {
      this.executeAttack(entity, world, grid, this.currentAttack);
    }
  }

  // ==========================================================================
  // Core Update Loop
  // ==========================================================================

  /**
   * Main update - manages phase checking and state machine
   */
  override update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Get health to check phase
    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (!health) return;

    // Check for defeat
    if (health.isDead) {
      this.bossState = "defeated";
      return;
    }

    // Check phase transitions
    this.checkPhaseTransition(health.current);

    // Update attack cooldowns
    this.updateCooldowns(delta);
    this.timeSinceLastAttack += delta;

    // Update state timer
    this.stateTimer += delta;

    // Get AI component for state sync
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.stateData["bossState"] = this.bossState;
      ai.stateData["currentPhase"] = this.currentPhase;
      ai.stateData["currentAttack"] = this.currentAttack?.name ?? null;
      ai.stateData["isTransitioning"] = this.isTransitioning;
    }

    // State machine
    switch (this.bossState) {
      case "idle":
        this.onBossIdle(entity, world, grid, delta);
        break;
      case "moving":
        this.onBossMoving(entity, world, grid, delta);
        break;
      case "winding_up":
        this.onBossWindingUp(entity, world, grid, delta);
        break;
      case "attacking":
        this.onBossAttacking(entity, world, grid, delta);
        break;
      case "recovering":
        this.onBossRecovering(entity, world, grid, delta);
        break;
      case "phase_transition":
        this.onPhaseTransition(entity, world, grid, delta);
        break;
      case "stunned":
        this.onBossStunned(entity, world, grid, delta);
        break;
      case "defeated":
        this.onBossDefeated(entity, world, grid, delta);
        break;
    }
  }

  // ==========================================================================
  // State Handlers
  // ==========================================================================

  /**
   * Idle state - decide next action
   */
  protected onBossIdle(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Find target
    this.target = this.selectTarget(entity, world, grid);
    if (!this.target) return;

    const phase = this.phases[this.currentPhase];
    if (!phase) return;
    
    // Check if it's time to attack
    if (this.timeSinceLastAttack >= phase.attackInterval) {
      const attack = this.selectNextAttack(entity, world, grid);
      if (attack) {
        this.startAttack(attack);
        return;
      }
    }

    // Otherwise, consider moving
    if (this.shouldMove(entity, world, grid)) {
      const direction = this.selectMoveDirection(entity, world, grid);
      if (direction) {
        this.executeMove(entity, grid, direction);
        this.transitionTo("moving");
      }
    }
  }

  /**
   * Moving state - wait for move to complete
   */
  protected onBossMoving(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Movement takes a fixed time
    if (this.stateTimer >= 200) {
      this.transitionTo("idle");
    }
  }

  /**
   * Wind-up state - preparing attack
   */
  protected onBossWindingUp(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (!this.currentAttack) {
      this.transitionTo("idle");
      return;
    }

    // Wind-up animation complete
    if (this.stateTimer >= this.currentAttack.windupTime) {
      this.transitionTo("attacking");
    }
  }

  /**
   * Attacking state - execute the attack
   */
  protected onBossAttacking(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (!this.currentAttack) {
      this.transitionTo("idle");
      return;
    }

    // Execute attack on first frame
    if (this.stateTimer < delta * 2) {
      this.executeAttack(entity, world, grid, this.currentAttack);
    }

    // Attack animation time (fixed at 300ms)
    if (this.stateTimer >= 300) {
      this.transitionTo("recovering");
    }
  }

  /**
   * Recovering state - post-attack recovery
   */
  protected onBossRecovering(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (!this.currentAttack) {
      this.transitionTo("idle");
      return;
    }

    if (this.stateTimer >= this.currentAttack.recoveryTime) {
      // Set cooldown
      this.currentAttack.currentCooldown = this.currentAttack.cooldown;
      this.currentAttack = null;
      this.timeSinceLastAttack = 0;
      this.transitionTo("idle");
    }
  }

  /**
   * Phase transition - dramatic pause when entering new phase
   */
  protected onPhaseTransition(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Phase transition takes 1 second
    if (this.stateTimer >= 1000) {
      this.isTransitioning = false;
      this.transitionTo("idle");
    }
  }

  /**
   * Stunned state - can't act
   */
  protected onBossStunned(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    if (this.cooldown <= 0) {
      this.transitionTo("idle");
    }
    this.cooldown -= delta;
  }

  /**
   * Defeated state - death animation
   */
  protected onBossDefeated(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Override in subclass for death effects
  }

  // ==========================================================================
  // Phase Management
  // ==========================================================================

  /**
   * Check if boss should transition to a new phase
   */
  protected checkPhaseTransition(currentHP: number): void {
    if (this.isTransitioning) return;

    const hpPercent = currentHP / this.maxHP;
    
    // Find the appropriate phase for current HP
    for (let i = this.phases.length - 1; i >= 0; i--) {
      const phase = this.phases[i];
      if (phase && hpPercent <= phase.hpThreshold && i > this.currentPhase) {
        this.enterPhase(i);
        return;
      }
    }
  }

  /**
   * Enter a new phase
   */
  protected enterPhase(phaseIndex: number): void {
    this.currentPhase = phaseIndex;
    this.isTransitioning = true;
    const phase = this.phases[phaseIndex];
    this.hasSuperArmor = phase?.superArmor ?? false;
    this.transitionTo("phase_transition");
    
    // Call phase-specific setup
    this.onPhaseEnter(phaseIndex);
  }

  /**
   * Override for phase-specific setup
   */
  protected onPhaseEnter(phaseIndex: number): void {
    // Override in subclass
  }

  // ==========================================================================
  // Attack Selection & Execution
  // ==========================================================================

  /**
   * Select the next attack to use
   */
  protected selectNextAttack(entity: Entity, world: World, grid: BattleGrid): BossAttack | null {
    const phase = this.phases[this.currentPhase];
    if (!phase) return null;
    
    const availableAttacks: BossAttack[] = [];

    // Get attacks available in this phase that aren't on cooldown
    for (const attackName of phase.attacks) {
      const attack = this.attacks.get(attackName);
      if (attack && attack.currentCooldown <= 0) {
        // Check if attack can hit from current position
        if (this.canUseAttack(entity, world, grid, attack)) {
          availableAttacks.push(attack);
        }
      }
    }

    if (availableAttacks.length === 0) return null;

    // Random selection (can be overridden for smarter selection)
    return availableAttacks[Math.floor(Math.random() * availableAttacks.length)] ?? null;
  }

  /**
   * Check if an attack can be used from current position
   */
  protected canUseAttack(entity: Entity, world: World, grid: BattleGrid, attack: BossAttack): boolean {
    // Override for attack-specific checks
    return true;
  }

  /**
   * Start an attack (enter wind-up)
   */
  protected startAttack(attack: BossAttack): void {
    this.currentAttack = attack;
    this.transitionTo("winding_up");
  }

  /**
   * Execute the current attack - MUST be implemented by subclass
   */
  protected abstract executeAttack(
    entity: Entity, 
    world: World, 
    grid: BattleGrid, 
    attack: BossAttack
  ): void;

  // ==========================================================================
  // Movement
  // ==========================================================================

  /**
   * Determine if boss should move
   */
  protected shouldMove(entity: Entity, world: World, grid: BattleGrid): boolean {
    // Override for boss-specific movement logic
    return Math.random() < 0.3; // 30% chance to move when idle
  }

  /**
   * Select direction to move
   */
  protected selectMoveDirection(entity: Entity, world: World, grid: BattleGrid): MoveDirection | null {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos || !this.target) return null;

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return null;

    // Boss-specific movement logic (stay on enemy side)
    const directions: MoveDirection[] = [];
    
    if (pos.y > 0) directions.push("up");
    if (pos.y < 2) directions.push("down");
    if (pos.x > 3) directions.push("left");
    if (pos.x < 5) directions.push("right");

    if (directions.length === 0) return null;
    return directions[Math.floor(Math.random() * directions.length)] ?? null;
  }

  // ==========================================================================
  // Utility
  // ==========================================================================

  /**
   * Transition to a new state
   */
  protected transitionTo(newState: BossState): void {
    this.bossState = newState;
    this.stateTimer = 0;
  }

  /**
   * Update attack cooldowns
   */
  protected updateCooldowns(delta: number): void {
    for (const attack of this.attacks.values()) {
      if (attack.currentCooldown > 0) {
        attack.currentCooldown -= delta;
      }
    }
  }

  /**
   * Deal damage to an entity at a position
   */
  protected dealDamage(
    world: World, 
    grid: BattleGrid, 
    position: GridPosition, 
    damage: number
  ): boolean {
    const targetId = grid.getEntityAt(position.x, position.y);
    if (!targetId) return false;

    const targetEntity = world.getEntity(targetId);
    if (!targetEntity) return false;

    const health = targetEntity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (!health || health.isDead) return false;

    // Check invincibility
    if (health.invincibilityFrames > 0) return false;

    // Apply damage
    health.current = Math.max(0, health.current - damage);
    health.isDead = health.current <= 0;
    health.invincibilityFrames = 90; // 1.5 seconds at 60fps

    return true;
  }

  /**
   * Check if position is on player side
   */
  protected isPlayerSide(x: number): boolean {
    return x >= 0 && x <= 2;
  }

  /**
   * Get all positions in a row
   */
  protected getRowPositions(y: number, playerSideOnly: boolean = true): GridPosition[] {
    const positions: GridPosition[] = [];
    const startX = playerSideOnly ? 0 : 0;
    const endX = playerSideOnly ? 3 : 6;
    
    for (let x = startX; x < endX; x++) {
      positions.push({ x, y });
    }
    return positions;
  }

  /**
   * Stun the boss
   */
  override stun(duration: number): void {
    // Super armor prevents stun
    if (this.hasSuperArmor) return;
    
    this.bossState = "stunned";
    this.cooldown = duration;
    this.currentAttack = null;
  }

  /**
   * Reset boss state
   */
  override reset(): void {
    super.reset();
    this.bossState = "idle";
    this.currentPhase = 0;
    this.stateTimer = 0;
    this.currentAttack = null;
    this.attackQueue = [];
    this.timeSinceLastAttack = 0;
    this.isTransitioning = false;
    this.hasSuperArmor = this.phases[0]?.superArmor ?? false;
    
    // Reset all attack cooldowns
    for (const attack of this.attacks.values()) {
      attack.currentCooldown = 0;
    }
  }

  /**
   * Get current boss state for rendering
   */
  getBossState(): BossState {
    return this.bossState;
  }

  /**
   * Get current phase index
   */
  getCurrentPhase(): number {
    return this.currentPhase;
  }

  /**
   * Get current attack name (for animation)
   */
  getCurrentAttackName(): string | null {
    return this.currentAttack?.name ?? null;
  }
}
