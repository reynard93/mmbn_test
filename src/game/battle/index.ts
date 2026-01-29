/**
 * Battle System
 *
 * Core battle functionality for MMBN-style 6x3 grid combat.
 * Includes grid management, state machine, and phase handlers.
 */

// Grid data structure
export { BattleGrid } from "./BattleGrid";

// Battle context and state
export {
  createBattleContext,
  generateChipPool,
  canSelectChip,
  calculateBustingLevel,
  updateBustingScore,
  allEnemiesDefeated,
  resetForNewTurn,
} from "./BattleContext";
export type { BattlePhase, BattleContext } from "./BattleContext";

// Battle state machine
export {
  BattleStateMachine,
  createBattleStateMachine,
} from "./BattleStateMachine";
export type { PhaseHandler } from "./BattleStateMachine";

// Phase handlers
export {
  IntroPhase,
  createIntroPhase,
  ChipSelectPhase,
  createChipSelectPhase,
  ExecutionPhase,
  createExecutionPhase,
  ResultPhase,
  createResultPhase,
} from "./phases";

// Panel effects and management
export {
  PANEL_EFFECTS,
  PANEL_RENDER_PRIORITY,
  PANEL_COLORS,
  getPanelEffect,
  canStandOn,
  willBreakOnStep,
  getPanelDamage,
  getPanelRegen,
  getElementMultiplier,
  halvesDamage,
  reflectsProjectiles,
  isSlippery,
  slowsMovement,
  reducesAccuracy,
  getForcedDirection,
  getMagnetEffect,
  getPanelTransition,
} from "./PanelManager";
export type { PanelEffect } from "./PanelManager";

// Movement logic
export {
  getDirectionDelta,
  getOppositeDirection,
  getAdjacentPositions,
  canMove,
  canMoveTo,
  moveEntityOnGrid,
  handleIceSlide,
  getAdjacentPanels,
  getMovablePanels,
  getPanelsInLine,
  findPath,
  applyArrowMovement,
} from "./GridMovement";
export type { Direction, MovementResult, MovementCapabilities } from "./GridMovement";

// Status effect system
export {
  StatusEffectSystem,
  entityCanAct,
  entityCanMove,
  getAccuracyModifier,
  getSpeedModifier,
  getDamageReduction,
} from "./systems/StatusEffectSystem";
