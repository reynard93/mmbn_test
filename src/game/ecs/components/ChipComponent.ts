/**
 * Chip Component
 *
 * Stores loaded battle chips for an entity.
 * Used during battle for chip queue management.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";
import type { ChipInstance } from "../../../types/chip";

// ============================================================================
// Chip Component
// ============================================================================

/**
 * Chip component interface
 */
export interface ChipComponent extends Component {
  readonly type: typeof ComponentTypes.CHIP;
  /** Chips loaded for this battle turn */
  loadedChips: ChipInstance[];
  /** Index of next chip to use */
  currentIndex: number;
  /** Whether chip is currently being used */
  isUsingChip: boolean;
  /** Frames remaining in current chip animation */
  chipAnimationFrames: number;
}

/**
 * Create a chip component
 * @param loadedChips - Initial loaded chips (optional)
 * @returns Chip component
 */
export function createChipComponent(
  loadedChips: ChipInstance[] = []
): ChipComponent {
  return {
    type: ComponentTypes.CHIP,
    loadedChips,
    currentIndex: 0,
    isUsingChip: false,
    chipAnimationFrames: 0,
  };
}

/**
 * Load chips into the component (returns new component, doesn't mutate)
 * @param chipComponent - Chip component
 * @param chips - Chips to load
 * @returns Updated chip component
 */
export function loadChips(
  chipComponent: ChipComponent,
  chips: ChipInstance[]
): ChipComponent {
  return {
    ...chipComponent,
    loadedChips: chips,
    currentIndex: 0,
  };
}

/**
 * Get the next chip to use (or undefined if none left)
 * @param chipComponent - Chip component
 * @returns Next chip or undefined
 */
export function getNextChip(
  chipComponent: ChipComponent
): ChipInstance | undefined {
  if (chipComponent.currentIndex >= chipComponent.loadedChips.length) {
    return undefined;
  }
  return chipComponent.loadedChips[chipComponent.currentIndex];
}

/**
 * Advance to next chip (returns new component, doesn't mutate)
 * @param chipComponent - Chip component
 * @returns Updated chip component
 */
export function advanceChip(chipComponent: ChipComponent): ChipComponent {
  return {
    ...chipComponent,
    currentIndex: chipComponent.currentIndex + 1,
    isUsingChip: false,
    chipAnimationFrames: 0,
  };
}

/**
 * Type guard for chip component
 */
export function isChipComponent(
  component: Component
): component is ChipComponent {
  return component.type === ComponentTypes.CHIP;
}
