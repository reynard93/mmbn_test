/**
 * ChipSelectPhase - Player chip selection
 * Based on MECHANICS.md Section 2.3, 9.2
 */

import type { ChipInstance } from "@/types/chip";
import type { PhaseHandler } from "../BattleStateMachine";
import type { BattleContext, BattlePhase } from "../BattleContext";
import { canSelectChip, generateChipPool } from "../BattleContext";

// ============================================================================
// Constants
// ============================================================================

/** Maximum chips that can be selected per turn */
const MAX_CHIPS_PER_TURN = 5;

/** Custom gauge drain rate per millisecond (optional time pressure) */
const CUSTOM_GAUGE_DRAIN_RATE = 0; // Set to 0 for no time pressure

// ============================================================================
// ChipSelectPhase Implementation
// ============================================================================

/**
 * ChipSelectPhase handles chip selection UI and logic
 *
 * Responsibilities:
 * - Display chip pool (5 random chips from folder)
 * - Allow player to select compatible chips
 * - Handle ADD (skip) button
 * - Transition to execution when confirmed
 */
export class ChipSelectPhase implements PhaseHandler {
  /** Whether player has confirmed selection */
  private selectionConfirmed: boolean = false;

  /** Whether player skipped selection (ADD button) */
  private selectionSkipped: boolean = false;

  /**
   * Enter chip select phase
   * - Generate new chip pool if needed
   * - Show chip select UI
   */
  enter(context: BattleContext): void {
    this.selectionConfirmed = false;
    this.selectionSkipped = false;

    // Generate chip pool if empty (first turn or after using all chips)
    if (context.chipPool.length === 0) {
      context.chipPool = generateChipPool(context);
    }

    // Clear previous selection
    context.selectedChips = [];

    // Chip select UI is shown automatically by battleStore's update loop
    // which monitors phase transitions and auto-opens showChipSelect when
    // entering the chip_select phase (see battleStore.ts lines 157-160)
    console.debug(
      `Chip select phase - Turn ${context.turn}, Pool: ${context.chipPool.length} chips, UI auto-shown via store subscription`
    );
  }

  /**
   * Update chip select phase
   * - Handle custom gauge drain (optional)
   * - Check for selection confirmation
   */
  update(context: BattleContext, delta: number): BattlePhase | null {
    context.turnTimer += delta;

    // Optional: Drain custom gauge for time pressure
    if (CUSTOM_GAUGE_DRAIN_RATE > 0) {
      context.customGauge = Math.max(
        0,
        context.customGauge - CUSTOM_GAUGE_DRAIN_RATE * delta
      );
    }

    // Check if selection was confirmed or skipped
    if (this.selectionConfirmed || this.selectionSkipped) {
      return "execution";
    }

    return null;
  }

  /**
   * Exit chip select phase
   * - Remove selected chips from folder
   * - Clear chip pool
   */
  exit(context: BattleContext): void {
    // Remove selected chips from folder (they're now in use)
    for (const selected of context.selectedChips) {
      const index = context.folder.findIndex(
        (c) =>
          c.chip.id === selected.chip.id && c.code === selected.code
      );
      if (index !== -1) {
        context.folder.splice(index, 1);
      }
    }

    // Clear chip pool (will be regenerated next chip select)
    context.chipPool = [];

    // Reset custom gauge for next execution phase
    context.customGauge = 0;

    console.debug(
      `Chip select complete - Selected ${context.selectedChips.length} chips`
    );
  }

  // ==========================================================================
  // Selection Methods (called by UI)
  // ==========================================================================

  /**
   * Attempt to select a chip from the pool
   * @param context - Battle context
   * @param chipIndex - Index in chip pool
   * @returns true if chip was selected
   */
  selectChip(context: BattleContext, chipIndex: number): boolean {
    const chip = context.chipPool[chipIndex];
    if (!chip) return false;

    // Check if chip can be selected based on current selection
    if (!canSelectChip(chip, context.selectedChips)) {
      return false;
    }

    // Check max chips limit
    if (context.selectedChips.length >= MAX_CHIPS_PER_TURN) {
      return false;
    }

    // Add to selection
    context.selectedChips.push(chip);

    // Remove from pool
    context.chipPool.splice(chipIndex, 1);

    return true;
  }

  /**
   * Deselect a chip (return to pool)
   * @param context - Battle context
   * @param selectionIndex - Index in selected chips
   * @returns true if chip was deselected
   */
  deselectChip(context: BattleContext, selectionIndex: number): boolean {
    const chip = context.selectedChips[selectionIndex];
    if (!chip) return false;

    // Remove from selection
    context.selectedChips.splice(selectionIndex, 1);

    // Return to pool
    context.chipPool.push(chip);

    return true;
  }

  /**
   * Confirm chip selection and proceed to execution
   * @param context - Battle context
   */
  confirmSelection(_context: BattleContext): void {
    this.selectionConfirmed = true;
  }

  /**
   * Skip chip selection (ADD button)
   * Proceeds to execution with no chips selected
   * @param context - Battle context
   */
  skipSelection(context: BattleContext): void {
    // Return all selected chips to pool
    context.chipPool.push(...context.selectedChips);
    context.selectedChips = [];

    this.selectionSkipped = true;
  }

  /**
   * Get selectable chips from pool
   * Returns chips that can be added to current selection
   */
  getSelectableChips(context: BattleContext): ChipInstance[] {
    return context.chipPool.filter((chip) =>
      canSelectChip(chip, context.selectedChips)
    );
  }

  /**
   * Check if a specific chip can be selected
   */
  canSelect(context: BattleContext, chipIndex: number): boolean {
    const chip = context.chipPool[chipIndex];
    if (!chip) return false;
    if (context.selectedChips.length >= MAX_CHIPS_PER_TURN) return false;
    return canSelectChip(chip, context.selectedChips);
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new ChipSelectPhase handler
 */
export function createChipSelectPhase(): ChipSelectPhase {
  return new ChipSelectPhase();
}
