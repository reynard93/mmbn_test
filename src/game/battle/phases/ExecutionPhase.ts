/**
 * ExecutionPhase - Real-time combat
 * Based on MECHANICS.md Section 1.2, 9.2
 */

import type { PhaseHandler } from "../BattleStateMachine";
import type { BattleContext, BattlePhase } from "../BattleContext";
import { allEnemiesDefeated, updateBustingScore } from "../BattleContext";
import { DEFAULT_CUSTOM_GAUGE } from "@/types/battle";
import { createEnemyAISystem } from "../systems/EnemyAISystem";
import { ChipEffectSystem, ChipEffectContext } from "@/game/chips/ChipEffectSystem";

// ============================================================================
// Constants
// ============================================================================

/** Frames per second for execution phase */
const FRAMES_PER_SECOND = 60;

/** Milliseconds per frame */
const MS_PER_FRAME = 1000 / FRAMES_PER_SECOND;

// ============================================================================
// ExecutionPhase Implementation
// ============================================================================

/**
 * ExecutionPhase handles real-time combat
 *
 * Responsibilities:
 * - Update ECS world (movement, attacks, AI)
 * - Fill custom gauge over time
 * - Check win/lose conditions
 * - Track busting score
 */
export class ExecutionPhase implements PhaseHandler {
  /** Accumulated time for frame counting */
  private frameAccumulator: number = 0;

  /** Current chip being used (index in selectedChips) */
  private currentChipIndex: number = 0;

  /** Enemy AI system instance */
  private enemyAISystem: ReturnType<typeof createEnemyAISystem> | null = null;

  /** Chip effect system instance */
  private chipEffectSystem: ChipEffectSystem = new ChipEffectSystem();

  /**
   * Enter execution phase
   * - Enable player movement
   * - Start enemy AI
   * - Reset custom gauge
   */
  enter(context: BattleContext): void {
    this.frameAccumulator = 0;
    this.currentChipIndex = 0;

    // Reset custom gauge (will fill during execution)
    context.customGauge = 0;

    // Player movement is enabled by default - battleStore.movePlayer
    // checks the phase is "execution" before allowing movement

    // Start enemy AI systems
    this.enemyAISystem = createEnemyAISystem();
    context.world.addSystem(this.enemyAISystem);

    console.debug(
      `Execution phase started - ${context.selectedChips.length} chips queued`
    );
  }

  /**
   * Update execution phase
   * - Update ECS world
   * - Fill custom gauge
   * - Check win/lose conditions
   */
  update(context: BattleContext, delta: number): BattlePhase | null {
    context.turnTimer += delta;

    // Count frames for busting score
    this.frameAccumulator += delta;
    while (this.frameAccumulator >= MS_PER_FRAME) {
      this.frameAccumulator -= MS_PER_FRAME;
      context.executionFrames += 1;
      updateBustingScore(context.bustingScore, {
        type: "time_elapsed",
        value: 1,
      });
    }

    // Update ECS world
    context.world.update(delta);

    // Update grid (panel regeneration, etc.)
    context.grid.update(delta);

    // Fill custom gauge over time
    this.updateCustomGauge(context, delta);

    // Check defeat condition (player HP <= 0)
    if (context.playerHP <= 0) {
      context.playerWon = false;
      context.battleOver = true;
      return "result";
    }

    // Check victory condition (all enemies defeated)
    if (allEnemiesDefeated(context)) {
      context.playerWon = true;
      context.battleOver = true;
      return "result";
    }

    // Check if custom gauge is full (return to chip select)
    if (context.customGauge >= 100) {
      return "chip_select";
    }

    return null;
  }

  /**
   * Exit execution phase
   * - Clean up execution state
   */
  exit(context: BattleContext): void {
    // Remove enemy AI system from world
    if (this.enemyAISystem) {
      context.world.removeSystem(this.enemyAISystem.name);
      this.enemyAISystem = null;
    }

    // Clear used chips
    context.selectedChips = [];
    this.currentChipIndex = 0;

    console.debug("Execution phase ended");
  }

  // ==========================================================================
  // Custom Gauge
  // ==========================================================================

  /**
   * Update custom gauge fill
   */
  private updateCustomGauge(context: BattleContext, delta: number): void {
    const fillRate =
      DEFAULT_CUSTOM_GAUGE.baseFillRate *
      DEFAULT_CUSTOM_GAUGE.fillMultiplier;

    // Fill gauge based on time elapsed
    // At default rate (0.5), fills in ~3.3 seconds at 60fps
    context.customGauge = Math.min(
      100,
      context.customGauge + fillRate * (delta / MS_PER_FRAME)
    );
  }

  // ==========================================================================
  // Chip Usage
  // ==========================================================================

  /**
   * Use the next queued chip
   * @returns The chip that was used, or null if no chips remaining
   */
  useNextChip(context: BattleContext): boolean {
    if (this.currentChipIndex >= context.selectedChips.length) {
      return false;
    }

    const chip = context.selectedChips[this.currentChipIndex];
    if (!chip) return false;

    // Track chip usage for busting score
    updateBustingScore(context.bustingScore, { type: "chip_used" });

    this.currentChipIndex += 1;

    // Execute chip effect
    const effectContext: ChipEffectContext = {
      world: context.world,
      grid: context.grid,
      userId: context.playerEntityId,
      chip: chip,
      facingDirection: 1, // Player faces right by default
    };

    const result = this.chipEffectSystem.executeChip(effectContext);

    if (result.success) {
      console.debug(
        `Chip effect executed: ${chip.chip.name} - ` +
        `${result.hitEntities.length} hits, ${result.totalDamage} damage`
      );

      // Track total damage dealt for result screen
      context.totalDamageDealt += result.totalDamage;
    } else {
      console.debug(`Chip effect failed: ${chip.chip.name} - ${result.error}`);
    }

    return true;
  }

  /**
   * Get current chip (for display)
   */
  getCurrentChip(context: BattleContext) {
    return context.selectedChips[this.currentChipIndex] ?? null;
  }

  /**
   * Get remaining chips count
   */
  getRemainingChipsCount(context: BattleContext): number {
    return context.selectedChips.length - this.currentChipIndex;
  }

  // ==========================================================================
  // Damage Handling
  // ==========================================================================

  /**
   * Apply damage to player
   * Called by damage systems
   */
  applyPlayerDamage(context: BattleContext, damage: number): void {
    context.playerHP = Math.max(0, context.playerHP - damage);

    // Track damage for busting score
    updateBustingScore(context.bustingScore, {
      type: "damage_taken",
      value: damage,
    });
  }

  /**
   * Apply damage to enemy
   * Called when player deals damage to enemies
   */
  applyEnemyDamage(context: BattleContext, damage: number): void {
    // Track total damage dealt for result screen
    context.totalDamageDealt += damage;
  }

  /**
   * Heal player
   */
  healPlayer(context: BattleContext, amount: number): void {
    context.playerHP = Math.min(context.playerMaxHP, context.playerHP + amount);
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new ExecutionPhase handler
 */
export function createExecutionPhase(): ExecutionPhase {
  return new ExecutionPhase();
}
