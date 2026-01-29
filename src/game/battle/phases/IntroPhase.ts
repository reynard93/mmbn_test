/**
 * IntroPhase - Battle start animation and setup
 * Based on MECHANICS.md Section 9.2
 */

import type { PhaseHandler } from "../BattleStateMachine";
import type { BattleContext, BattlePhase } from "../BattleContext";
import { generateChipPool } from "../BattleContext";

// ============================================================================
// Constants
// ============================================================================

/** Duration of intro animation in milliseconds */
const INTRO_DURATION = 1000;

// ============================================================================
// IntroPhase Implementation
// ============================================================================

/**
 * IntroPhase handles the battle start sequence
 *
 * Responsibilities:
 * - Play "Battle Start" animation
 * - Initialize battle entities
 * - Transition to chip select when complete
 */
export class IntroPhase implements PhaseHandler {
  private introTimer: number = 0;

  /**
   * Enter intro phase
   * - Reset timer
   * - Initialize battle state
   * - Play intro sound/animation (placeholder)
   */
  enter(context: BattleContext): void {
    this.introTimer = 0;

    // Reset battle state
    context.turn = 1;
    context.turnTimer = 0;
    context.battleOver = false;
    context.playerWon = null;
    context.bustingLevel = null;
    context.rewards = null;

    // Initialize custom gauge to full for first chip select
    context.customGauge = 100;

    // Generate initial chip pool
    context.chipPool = generateChipPool(context);
    context.selectedChips = [];

    // Record battle start time
    context.startTime = Date.now();
    context.executionFrames = 0;

    // TODO: Play battle start sound
    // TODO: Start intro animation
    console.debug("Battle intro started");
  }

  /**
   * Update intro phase
   * - Advance timer
   * - Transition to chip_select when intro complete
   */
  update(context: BattleContext, delta: number): BattlePhase | null {
    this.introTimer += delta;
    context.turnTimer = this.introTimer;

    // Check if intro animation is complete
    if (this.introTimer >= INTRO_DURATION) {
      return "chip_select";
    }

    return null;
  }

  /**
   * Exit intro phase
   * - Clean up intro animation
   */
  exit(_context: BattleContext): void {
    // TODO: Stop intro animation
    console.debug("Battle intro complete");
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new IntroPhase handler
 */
export function createIntroPhase(): IntroPhase {
  return new IntroPhase();
}
