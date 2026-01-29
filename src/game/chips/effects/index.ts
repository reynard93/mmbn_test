/**
 * Chip Effects Index
 * Registers all chip effects with the ChipEffectSystem
 */

import { chipEffectSystem } from "../ChipEffectSystem";
import { attackEffects, genericDamageEffect } from "./attackEffects";
import { supportEffects, genericHealEffect, genericStatusEffect } from "./supportEffects";

// ============================================================================
// Register All Effects
// ============================================================================

/**
 * Register all chip effects with the global chip effect system
 * Call this once during game initialization
 */
export function registerAllChipEffects(): void {
  // Register attack effects
  for (const [chipName, handler] of Object.entries(attackEffects)) {
    chipEffectSystem.registerEffect(chipName, handler);
  }

  // Register support effects
  for (const [chipName, handler] of Object.entries(supportEffects)) {
    chipEffectSystem.registerEffect(chipName, handler);
  }

  // Register generic handlers as fallbacks
  chipEffectSystem.registerGenericHandler("damage", genericDamageEffect);
  chipEffectSystem.registerGenericHandler("heal", genericHealEffect);
  chipEffectSystem.registerGenericHandler("status", genericStatusEffect);
}

// ============================================================================
// Re-exports
// ============================================================================

export * from "./attackEffects";
export * from "./supportEffects";
export { chipEffectSystem } from "../ChipEffectSystem";
export type {
  ChipEffectContext,
  ChipEffectResult,
  ChipEffectHandler,
} from "../ChipEffectSystem";
