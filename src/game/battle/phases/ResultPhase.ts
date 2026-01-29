/**
 * ResultPhase - Victory/Defeat screen and rewards
 * Based on MECHANICS.md Section 5.3, 9.2
 */

import type { PhaseHandler } from "../BattleStateMachine";
import type { BattleContext, BattlePhase } from "../BattleContext";
import type { BattleResult } from "@/types/battle";
import { calculateBustingLevel } from "../BattleContext";
import { playSound } from "@/game/audio";
import { SOUNDS } from "@/game/audio/sounds";
import { ChipDropSystem } from "../systems/ChipDropSystem";
import type { Chip } from "@/types/chip";

// ============================================================================
// Constants
// ============================================================================

/** Duration to show result screen before allowing exit (ms) */
const RESULT_DISPLAY_DURATION = 2000;

/** Base zenny reward per enemy */
const BASE_ZENNY_PER_ENEMY = 100;

/** Zenny multipliers by busting level */
const ZENNY_MULTIPLIERS: Record<string, number> = {
  S: 2.0,
  A: 1.5,
  B: 1.2,
  C: 1.0,
  D: 0.5,
};

// ============================================================================
// ResultPhase Implementation
// ============================================================================

/**
 * ResultPhase handles battle end screen
 *
 * Responsibilities:
 * - Calculate final busting level
 * - Calculate rewards (zenny, chip drops)
 * - Display victory/defeat screen
 * - Allow player to exit battle
 */
export class ResultPhase implements PhaseHandler {
  /** Timer for result display */
  private displayTimer: number = 0;

  /** Whether player can exit (after display duration) */
  private canExit: boolean = false;

  /** Whether player has requested exit */
  private exitRequested: boolean = false;

  /** Chip drop system instance */
  private chipDropSystem: ChipDropSystem;

  constructor() {
    this.chipDropSystem = new ChipDropSystem();
  }

  /**
   * Enter result phase
   * - Calculate final busting level
   * - Calculate rewards
   * - Show result screen
   */
  enter(context: BattleContext): void {
    this.displayTimer = 0;
    this.canExit = false;
    this.exitRequested = false;

    // Calculate final busting level
    context.bustingLevel = calculateBustingLevel(context.bustingScore);

    // Calculate rewards
    context.rewards = this.calculateRewards(context);

    // Log result
    if (context.playerWon) {
      console.debug(
        `Victory! Busting Level: ${context.bustingLevel}, Zenny: ${context.rewards?.zennyEarned}`
      );
    } else {
      console.debug("Defeat!");
    }

    // Show result screen UI
    context.showResultScreen = true;

    // Play victory/defeat sound
    this.playResultSound(context.playerWon === true);
  }

  /**
   * Update result phase
   * - Advance display timer
   * - Check for exit input
   */
  update(context: BattleContext, delta: number): BattlePhase | null {
    context.turnTimer += delta;
    this.displayTimer += delta;

    // Allow exit after display duration
    if (this.displayTimer >= RESULT_DISPLAY_DURATION) {
      this.canExit = true;
    }

    // Result phase is terminal - no automatic transition
    // Exit is handled externally (e.g., by BattleScene)
    return null;
  }

  /**
   * Exit result phase
   * - Clean up result screen
   */
  exit(context: BattleContext): void {
    // Hide result screen UI
    context.showResultScreen = false;
    console.debug("Exiting battle result");
  }

  // ==========================================================================
  // Sound Effects
  // ==========================================================================

  /**
   * Play victory or defeat sound
   */
  private playResultSound(isVictory: boolean): void {
    const soundKey = isVictory ? SOUNDS.VICTORY : SOUNDS.DEFEAT;
    playSound(soundKey).catch((err) => {
      console.debug(`Could not play result sound: ${err}`);
    });
  }

  // ==========================================================================
  // Reward Calculation
  // ==========================================================================

  /**
   * Calculate battle rewards
   */
  private calculateRewards(context: BattleContext): BattleResult {
    const victory = context.playerWon === true;
    const bustingLevel = context.bustingLevel ?? "D";

    // Calculate zenny
    let zennyEarned = 0;
    if (victory) {
      const baseZenny = context.enemyIds.length * BASE_ZENNY_PER_ENEMY;
      const multiplier = ZENNY_MULTIPLIERS[bustingLevel] ?? 1.0;
      zennyEarned = Math.floor(baseZenny * multiplier);
    }

    // Get total damage dealt from context (tracked during battle)
    const totalDamageDealt = context.totalDamageDealt;

    // Calculate chip drops (only on victory)
    const chipsDropped = this.calculateChipDrops(context, bustingLevel);

    // Calculate time in frames
    const timeFrames = context.executionFrames;

    return {
      victory,
      bustingScore: { ...context.bustingScore },
      zennyEarned,
      chipsDropped,
      totalDamageDealt,
      totalDamageTaken: context.bustingScore.damageTaken,
      turnsTaken: context.turn,
      timeFrames,
    };
  }

  /**
   * Calculate which chips drop from defeated enemies
   */
  private calculateChipDrops(
    context: BattleContext,
    bustingLevel: string
  ): Chip[] {
    if (context.playerWon !== true) {
      return [];
    }

    // Get enemy types from enemy IDs (placeholder - would lookup actual enemy data)
    const enemyTypes = context.enemyIds.map((id) => {
      // Extract enemy type from ID or default to generic
      const parts = id.split("_");
      return parts[0] || "Mettaur";
    });

    // Calculate drop IDs using chip drop system
    const droppedChipIds = this.chipDropSystem.calculateTotalDrops(
      enemyTypes,
      bustingLevel
    );

    // Convert chip IDs to Chip objects (placeholder - would lookup from chip registry)
    // For now, create minimal Chip objects with just the ID
    const chipsDropped: Chip[] = droppedChipIds.map((id) => ({
      id,
      name: `Chip_${id}`,
      type: "Standard" as const,
      element: "Null" as const,
      baseDamage: 0,
      codes: ["*" as const],
      memoryUsage: 10,
      description: "",
      effect: { type: "damage" as const, range: "single" as const },
      rarity: "Common" as const,
      dropRate: 0.1,
    }));

    return chipsDropped;
  }

  // ==========================================================================
  // Exit Control
  // ==========================================================================

  /**
   * Check if player can exit result screen
   */
  canExitResult(): boolean {
    return this.canExit;
  }

  /**
   * Request to exit result screen
   * Called by UI when player presses confirm
   */
  requestExit(): void {
    if (this.canExit) {
      this.exitRequested = true;
    }
  }

  /**
   * Check if exit was requested
   */
  isExitRequested(): boolean {
    return this.exitRequested;
  }

  /**
   * Get display progress (0-1)
   * Useful for animations
   */
  getDisplayProgress(): number {
    return Math.min(1, this.displayTimer / RESULT_DISPLAY_DURATION);
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new ResultPhase handler
 */
export function createResultPhase(): ResultPhase {
  return new ResultPhase();
}
