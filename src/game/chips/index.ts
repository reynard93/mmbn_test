/**
 * Chip System Index
 * Exports chip effect system and utilities
 */

export { ChipEffectSystem, chipEffectSystem } from "./ChipEffectSystem";
export type {
  ChipEffectContext,
  ChipEffectResult,
  ChipEffectHandler,
} from "./ChipEffectSystem";
export {
  createEmptyResult,
  createHitResult,
  getTargetPanels,
  calculateDamage,
} from "./ChipEffectSystem";

export { registerAllChipEffects } from "./effects";
export * from "./effects/attackEffects";
export * from "./effects/supportEffects";
