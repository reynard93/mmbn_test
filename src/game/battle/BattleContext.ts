/**
 * BattleContext - Complete battle state container
 * Based on MECHANICS.md Section 8.2
 */

import type { ChipInstance } from "@/types/chip";
import type { BustingScore, BattleResult, BattleConfig } from "@/types/battle";
import type { EntityId } from "../ecs/types";
import { BattleGrid } from "./BattleGrid";
import { World } from "../ecs/World";

// ============================================================================
// Battle Phase Types
// ============================================================================

/**
 * Battle phases for state machine
 * - intro: Battle starts, screen transition
 * - chip_select: Player selects chips from pool
 * - execution: Real-time combat
 * - result: Victory/Defeat screen
 */
export type BattlePhase = "intro" | "chip_select" | "execution" | "result";

// ============================================================================
// Battle Context Interface
// ============================================================================

/**
 * Complete battle state context
 * Contains all state needed for battle flow
 */
export interface BattleContext {
  // Core state
  /** Current battle phase */
  phase: BattlePhase;
  /** Current turn number (starts at 1) */
  turn: number;
  /** Timer for current turn/phase in milliseconds */
  turnTimer: number;

  // Player state
  /** Player's current HP */
  playerHP: number;
  /** Player's maximum HP */
  playerMaxHP: number;
  /** Player entity ID in ECS world */
  playerEntityId: EntityId;
  /** Custom gauge fill percentage (0-100) */
  customGauge: number;
  /** Chips selected for current turn */
  selectedChips: ChipInstance[];
  /** Available chips to select from (5 random from folder) */
  chipPool: ChipInstance[];
  /** Full chip folder */
  folder: ChipInstance[];

  // Enemy state
  /** Active enemy entity IDs */
  enemyIds: EntityId[];

  // World state
  /** The 6x3 battle grid */
  grid: BattleGrid;
  /** ECS world for entities and systems */
  world: World;

  // Scoring
  /** Current busting score tracking */
  bustingScore: BustingScore;
  /** Battle start timestamp */
  startTime: number;
  /** Frames elapsed in execution phases */
  executionFrames: number;

  // Results
  /** Calculated busting level (null until battle ends) */
  bustingLevel: "S" | "A" | "B" | "C" | "D" | null;
  /** Battle rewards (null until victory) */
  rewards: BattleResult | null;
  /** Total damage dealt to enemies during battle */
  totalDamageDealt: number;
  /** Whether to show result screen UI */
  showResultScreen: boolean;

  // Flags
  /** Whether battle has ended */
  battleOver: boolean;
  /** Whether player won (null if battle ongoing) */
  playerWon: boolean | null;
}

// ============================================================================
// Context Factory
// ============================================================================

/**
 * Create initial busting score
 */
function createInitialBustingScore(): BustingScore {
  return {
    score: 10, // Start at max, deduct for damage/time/chips
    timeFrames: 0,
    damageTaken: 0,
    chipsUsed: 0,
    busterOnly: true,
    level: "S",
  };
}

/**
 * Create a new battle context from configuration
 */
export function createBattleContext(config: BattleConfig): BattleContext {
  const world = new World();
  const grid = config.initialGrid
    ? BattleGrid.fromJSON(config.initialGrid)
    : new BattleGrid();

  // Create player entity (placeholder ID, actual entity created by battle system)
  const playerEntityId = "player" as EntityId;

  return {
    // Core state
    phase: "intro",
    turn: 1,
    turnTimer: 0,

    // Player state
    playerHP: config.playerHP,
    playerMaxHP: config.playerMaxHP,
    playerEntityId,
    customGauge: 100, // Start full for first chip select
    selectedChips: [],
    chipPool: [],
    folder: [...config.folder],

    // Enemy state
    enemyIds: config.enemies as EntityId[],

    // World state
    grid,
    world,

    // Scoring
    bustingScore: createInitialBustingScore(),
    startTime: Date.now(),
    executionFrames: 0,

    // Results
    bustingLevel: null,
    rewards: null,
    totalDamageDealt: 0,
    showResultScreen: false,

    // Flags
    battleOver: false,
    playerWon: null,
  };
}

// ============================================================================
// Context Helpers
// ============================================================================

/**
 * Generate chip pool from folder (5 random chips)
 */
export function generateChipPool(context: BattleContext): ChipInstance[] {
  const available = [...context.folder];
  const pool: ChipInstance[] = [];

  // Draw 5 random chips (or less if folder is smaller)
  const drawCount = Math.min(5, available.length);
  for (let i = 0; i < drawCount; i++) {
    const index = Math.floor(Math.random() * available.length);
    const chip = available.splice(index, 1)[0];
    if (chip) {
      pool.push(chip);
    }
  }

  return pool;
}

/**
 * Check if a chip can be selected based on current selection
 * Rules:
 * - Same name chips can be selected together
 * - Same code chips can be selected together
 * - Cannot mix different names with different codes
 */
export function canSelectChip(
  chip: ChipInstance,
  currentSelection: ChipInstance[]
): boolean {
  if (currentSelection.length === 0) return true;
  if (currentSelection.length >= 5) return false;

  // Check if chip matches by name or code
  const firstChip = currentSelection[0]!;

  // Same name always allowed
  if (chip.chip.name === firstChip.chip.name) return true;

  // Same code always allowed
  if (chip.code === firstChip.code) return true;

  // Wildcard (*) matches any code
  if (chip.code === "*" || firstChip.code === "*") return true;

  // Check if all selected chips share a common trait
  const allSameName = currentSelection.every(
    (c) => c.chip.name === chip.chip.name
  );
  const allSameCode = currentSelection.every(
    (c) => c.code === chip.code || c.code === "*" || chip.code === "*"
  );

  return allSameName || allSameCode;
}

/**
 * Calculate busting level from score
 */
export function calculateBustingLevel(
  score: BustingScore
): "S" | "A" | "B" | "C" | "D" {
  if (score.score >= 10) return "S";
  if (score.score >= 7) return "A";
  if (score.score >= 4) return "B";
  if (score.score >= 1) return "C";
  return "D";
}

/**
 * Update busting score based on battle events
 */
export function updateBustingScore(
  score: BustingScore,
  event: {
    type: "damage_taken" | "chip_used" | "time_elapsed";
    value?: number;
  }
): void {
  switch (event.type) {
    case "damage_taken":
      score.damageTaken += event.value ?? 0;
      // Deduct points for damage taken
      if (score.damageTaken > 0) {
        score.score = Math.max(0, score.score - 1);
      }
      break;

    case "chip_used":
      score.chipsUsed += 1;
      score.busterOnly = false;
      break;

    case "time_elapsed":
      score.timeFrames += event.value ?? 0;
      // Deduct points for slow completion (every ~5 seconds)
      if (score.timeFrames > 300 && score.timeFrames % 300 < 10) {
        score.score = Math.max(0, score.score - 1);
      }
      break;
  }

  // Recalculate level
  score.level = calculateBustingLevel(score);
}

/**
 * Check if all enemies are defeated
 */
export function allEnemiesDefeated(context: BattleContext): boolean {
  console.debug(`Checking enemies: ${context.enemyIds.length} enemy IDs`);
  for (const enemyId of context.enemyIds) {
    const entity = context.world.getEntity(enemyId);
    console.debug(`Enemy ${enemyId}: found=${!!entity}, active=${entity?.isActive}`);
    if (entity && entity.isActive) {
      return false;
    }
  }
  return true;
}

/**
 * Reset context for new turn
 */
export function resetForNewTurn(context: BattleContext): void {
  context.turn += 1;
  context.turnTimer = 0;
  context.selectedChips = [];
  context.chipPool = generateChipPool(context);
}
